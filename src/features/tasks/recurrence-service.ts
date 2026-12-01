import "server-only";
import type { PoolClient } from "pg";
import { db, type Queryable } from "@/lib/db";
import { logActivity } from "@/lib/activity";
import { AppError } from "@/lib/auth/errors";
import type { CurrentUser } from "@/lib/auth/current-user";
import { todayIST } from "@/lib/dates";
import { canAssign, canEditTask, canViewTask, scopeSql, type TaskAccess } from "./policy";
import {
  computeFirstRunDate,
  computeNextRunDate,
  type RecurrenceFrequency,
  type RecurrenceRule,
  type RecurrenceSpawnMode,
} from "./recurrence";
import type { CreateTaskInput, RecurrenceRuleInput, UpdateRecurrenceInput } from "./schema";

const RECURRENCE_SYNC_LOCK = 724_002;
const MAX_CATCHUP_PER_RUN = 12;

const invalid = (message: string) => new AppError(message, 422, "VALIDATION_ERROR");
const notFound = () => new AppError("Recurring schedule not found", 404, "NOT_FOUND");

export interface RecurrenceRow {
  id: string;
  title: string;
  description: string | null;
  category_id: string;
  category_name: string;
  category_colour: string;
  priority_id: string;
  priority_name: string;
  priority_colour: string;
  owner_id: string | null;
  owner_name: string | null;
  created_by: string | null;
  client_id: string | null;
  client_name: string | null;
  follow_up_every_days: number | null;
  frequency: RecurrenceFrequency;
  interval_count: number;
  weekdays: number[] | null;
  month_day: number | null;
  spawn_mode: RecurrenceSpawnMode;
  start_date: string;
  end_date: string | null;
  max_occurrences: number | null;
  occurrences_created: number;
  next_run_date: string | null;
  is_active: boolean;
  created_at: string;
  updated_at: string;
}

interface RawRecurrenceRow {
  id: string;
  title: string;
  description: string | null;
  category_id: string;
  priority_id: string;
  owner_id: string | null;
  owner_active: boolean;
  created_by: string | null;
  client_id: string | null;
  follow_up_every_days: number | null;
  frequency: RecurrenceFrequency;
  interval_count: number;
  weekdays: number[] | null;
  month_day: number | null;
  spawn_mode: RecurrenceSpawnMode;
  start_date: string;
  end_date: string | null;
  max_occurrences: number | null;
  occurrences_created: number;
  next_run_date: string | null;
  is_active: boolean;
}

const toRule = (r: Pick<RawRecurrenceRow, "frequency" | "interval_count" | "weekdays" | "month_day" | "start_date" | "end_date" | "max_occurrences" | "occurrences_created">): RecurrenceRule => ({
  frequency: r.frequency,
  intervalCount: r.interval_count,
  weekdays: r.weekdays,
  monthDay: r.month_day,
  startDate: r.start_date,
  endDate: r.end_date,
  maxOccurrences: r.max_occurrences,
  occurrencesCreated: r.occurrences_created,
});

async function assertReferences(tx: Queryable, input: { categoryId: string; priorityId: string; ownerId: string | null; clientId: string | null; actorId: string }): Promise<{ defaultFollowUpDays: number | null; ownerName: string | null }> {
  const cat = await tx.query<{ default_follow_up_days: number | null }>(
    "SELECT default_follow_up_days FROM task_categories WHERE id = $1 AND is_active FOR KEY SHARE",
    [input.categoryId],
  );
  if (!cat.rows[0]) throw invalid("Choose a category from the list");

  const pri = await tx.query("SELECT 1 FROM task_priorities WHERE id = $1 AND is_active FOR KEY SHARE", [input.priorityId]);
  if (!pri.rowCount) throw invalid("Choose a priority from the list");

  let ownerName: string | null = null;
  if (input.ownerId && input.ownerId !== input.actorId) {
    const u = await tx.query<{ name: string }>("SELECT name FROM users WHERE id = $1 AND is_active", [input.ownerId]);
    if (!u.rows[0]) throw invalid("Choose an active staff member");
    ownerName = u.rows[0].name;
  }

  if (input.clientId) {
    const cl = await tx.query("SELECT 1 FROM clients WHERE id = $1", [input.clientId]);
    if (!cl.rowCount) throw invalid("Choose a client that exists");
  }

  return { defaultFollowUpDays: cat.rows[0].default_follow_up_days, ownerName };
}

/**
 * Creates a recurring task template and immediately materializes its first occurrence.
 */
export async function createRecurringTask(
  input: CreateTaskInput,
  actor: CurrentUser,
): Promise<{ id: string; recurrenceId: string }> {
  const rec = input.recurrence;
  if (!rec) throw invalid("Recurrence rule is required");

  const ownerId = input.ownerId === undefined ? actor.id : input.ownerId;
  if (ownerId !== actor.id && !canAssign(actor)) {
    throw new AppError("You can only create tasks for yourself", 403, "FORBIDDEN");
  }

  const rule: RecurrenceRule = {
    frequency: rec.frequency,
    intervalCount: rec.intervalCount,
    weekdays: rec.weekdays ?? null,
    monthDay: rec.monthDay ?? null,
    startDate: rec.startDate,
    endDate: rec.endDate ?? null,
    maxOccurrences: rec.maxOccurrences ?? null,
    occurrencesCreated: 0,
  };
  const firstDate = computeFirstRunDate(rule);
  if (!firstDate) throw invalid("Recurrence limits produce no valid start date");

  return db.transaction(async (tx) => {
    const { defaultFollowUpDays, ownerName } = await assertReferences(tx, {
      categoryId: input.categoryId,
      priorityId: input.priorityId,
      ownerId,
      clientId: input.clientId ?? null,
      actorId: actor.id,
    });
    const everyDays = input.followUpEveryDays === undefined ? defaultFollowUpDays : input.followUpEveryDays;

    const nextAfterFirst =
      rec.spawnMode === "on_schedule"
        ? computeNextRunDate({ ...rule, occurrencesCreated: 1 }, firstDate)
        : null;

    const { rows: recRows } = await tx.query<{ id: string }>(
      `INSERT INTO task_recurrences (
         title, description, category_id, priority_id, owner_id, created_by, client_id, follow_up_every_days,
         frequency, interval_count, weekdays, month_day, spawn_mode, start_date, end_date, max_occurrences,
         occurrences_created, next_run_date
       ) VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12,$13,$14::date,$15::date,$16,1,$17::date)
       RETURNING id`,
      [
        input.title, input.description ?? null, input.categoryId, input.priorityId, ownerId, actor.id,
        input.clientId ?? null, everyDays, rec.frequency, rec.intervalCount, rec.weekdays ?? null,
        rec.monthDay ?? null, rec.spawnMode, rec.startDate, rec.endDate ?? null, rec.maxOccurrences ?? null,
        nextAfterFirst,
      ],
    );
    const recurrenceId = recRows[0]!.id;

    const { rows: taskRows } = await tx.query<{ id: string }>(
      `INSERT INTO tasks (
         title, description, category_id, priority_id, owner_id, created_by, client_id,
         due_date, follow_up_every_days, recurrence_id, recurrence_date
       ) VALUES ($1,$2,$3,$4,$5,$6,$7,$8::date,$9,$10,$8::date)
       RETURNING id`,
      [
        input.title, input.description ?? null, input.categoryId, input.priorityId, ownerId, actor.id,
        input.clientId ?? null, firstDate, everyDays, recurrenceId,
      ],
    );
    const id = taskRows[0]!.id;
    const forWhom = ownerId === actor.id ? "" : ownerName ? ` for ${ownerName}` : " (unassigned)";
    await logActivity(
      {
        entityType: "task",
        entityId: id,
        clientId: input.clientId ?? null,
        action: "created",
        summary: `Created recurring task "${input.title}"${forWhom}`,
        actorId: actor.id,
      },
      tx,
    );

    return { id, recurrenceId };
  });
}

/**
 * Attaches a new recurring schedule to an existing non-recurring task inside the caller's transaction.
 */
export async function attachRecurrenceToTask(
  tx: Queryable,
  taskId: string,
  taskData: {
    title: string;
    description: string | null;
    categoryId: string;
    priorityId: string;
    ownerId: string | null;
    clientId: string | null;
    followUpEveryDays: number | null;
  },
  rec: RecurrenceRuleInput,
  actor: CurrentUser,
): Promise<string> {
  const rule: RecurrenceRule = {
    frequency: rec.frequency,
    intervalCount: rec.intervalCount,
    weekdays: rec.weekdays ?? null,
    monthDay: rec.monthDay ?? null,
    startDate: rec.startDate,
    endDate: rec.endDate ?? null,
    maxOccurrences: rec.maxOccurrences ?? null,
    occurrencesCreated: 1,
  };
  const nextAfterCurrent = rec.spawnMode === "on_schedule" ? computeNextRunDate(rule, rec.startDate) : null;

  const { rows } = await tx.query<{ id: string }>(
    `INSERT INTO task_recurrences (
       title, description, category_id, priority_id, owner_id, created_by, client_id, follow_up_every_days,
       frequency, interval_count, weekdays, month_day, spawn_mode, start_date, end_date, max_occurrences,
       occurrences_created, next_run_date
     ) VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12,$13,$14::date,$15::date,$16,1,$17::date)
     RETURNING id`,
    [
      taskData.title,
      taskData.description,
      taskData.categoryId,
      taskData.priorityId,
      taskData.ownerId,
      actor.id,
      taskData.clientId,
      taskData.followUpEveryDays,
      rec.frequency,
      rec.intervalCount,
      rec.weekdays ?? null,
      rec.monthDay ?? null,
      rec.spawnMode,
      rec.startDate,
      rec.endDate ?? null,
      rec.maxOccurrences ?? null,
      nextAfterCurrent,
    ],
  );
  const recurrenceId = rows[0]!.id;

  await tx.query(
    `UPDATE tasks
     SET recurrence_id = $1, recurrence_date = $2::date, due_date = COALESCE(due_date, $2::date), updated_at = now()
     WHERE id = $3`,
    [recurrenceId, rec.startDate, taskId],
  );

  await logActivity(
    {
      entityType: "task",
      entityId: taskId,
      clientId: taskData.clientId,
      action: "edited",
      summary: `Made "${taskData.title}" a recurring task`,
      actorId: actor.id,
    },
    tx,
  );

  return recurrenceId;
}

/**
 * Materializes due `on_schedule` recurring tasks up to `todayIST(now)`.
 * Safe to call concurrently; uses a transaction-level advisory lock.
 */
export async function syncRecurringTasks(now: Date = new Date()): Promise<{ status: "skipped" | "ran"; created: number }> {
  const today = todayIST(now);
  return db.transaction(async (tx) => {
    const lock = await tx.query<{ ok: boolean }>("SELECT pg_try_advisory_xact_lock($1) AS ok", [RECURRENCE_SYNC_LOCK]);
    if (!lock.rows[0]?.ok) return { status: "skipped", created: 0 };

    const { rows } = await tx.query<RawRecurrenceRow>(
      `SELECT id, title, description, category_id, priority_id, owner_id, true AS owner_active, created_by, client_id,
              follow_up_every_days, frequency, interval_count, weekdays, month_day, spawn_mode,
              to_char(start_date, 'YYYY-MM-DD') AS start_date,
              to_char(end_date, 'YYYY-MM-DD') AS end_date,
              max_occurrences, occurrences_created,
              to_char(next_run_date, 'YYYY-MM-DD') AS next_run_date,
              is_active
       FROM task_recurrences
       WHERE is_active = true AND spawn_mode = 'on_schedule' AND next_run_date IS NOT NULL AND next_run_date <= $1::date
       FOR UPDATE SKIP LOCKED`,
      [today],
    );

    let created = 0;
    for (const r of rows) {
      let runDate = r.next_run_date;
      let count = r.occurrences_created;
      let steps = 0;

      while (runDate && runDate <= today && steps < MAX_CATCHUP_PER_RUN) {
        const { rows: inserted } = await tx.query<{ id: string }>(
          `INSERT INTO tasks (
             title, description, category_id, priority_id, owner_id, created_by, client_id,
             due_date, follow_up_every_days, recurrence_id, recurrence_date
           )
           SELECT $1,$2,c.id,p.id,$5,$6,$7,$8::date,$9,$10,$8::date
           FROM (SELECT COALESCE((SELECT id FROM task_categories WHERE id = $3 AND is_active), (SELECT id FROM task_categories WHERE is_active ORDER BY sort_order, id LIMIT 1)) AS id) c,
                (SELECT COALESCE((SELECT id FROM task_priorities WHERE id = $4 AND is_active), (SELECT id FROM task_priorities WHERE is_active ORDER BY rank, id LIMIT 1)) AS id) p
           WHERE c.id IS NOT NULL AND p.id IS NOT NULL
           ON CONFLICT (recurrence_id, recurrence_date) WHERE recurrence_id IS NOT NULL DO NOTHING
           RETURNING id`,
          [r.title, r.description, r.category_id, r.priority_id, r.owner_id, r.created_by, r.client_id, runDate, r.follow_up_every_days, r.id],
        );
        if (inserted[0]) {
          created++;
          await logActivity(
            {
              entityType: "task",
              entityId: inserted[0].id,
              clientId: r.client_id,
              action: "auto_created",
              summary: `Raised recurring task "${r.title}"`,
              actorId: null,
            },
            tx,
          );
        }
        count++;
        steps++;
        runDate = computeNextRunDate({ ...toRule(r), occurrencesCreated: count }, runDate);
      }

      const stillActive = runDate !== null;
      await tx.query(
        `UPDATE task_recurrences
         SET occurrences_created = $1, next_run_date = $2::date, is_active = $3, updated_at = now()
         WHERE id = $4`,
        [count, runDate, stillActive, r.id],
      );
    }

    return { status: "ran", created };
  });
}

/**
 * Spawns the next occurrence for `after_completion` series when a task is marked done.
 */
export async function spawnNextAfterCompletion(
  tx: PoolClient,
  recurrenceId: string,
  now: Date = new Date(),
): Promise<string | null> {
  const { rows } = await tx.query<RawRecurrenceRow>(
    `SELECT id, title, description, category_id, priority_id, owner_id, true AS owner_active, created_by, client_id,
            follow_up_every_days, frequency, interval_count, weekdays, month_day, spawn_mode,
            to_char(start_date, 'YYYY-MM-DD') AS start_date,
            to_char(end_date, 'YYYY-MM-DD') AS end_date,
            max_occurrences, occurrences_created,
            to_char(next_run_date, 'YYYY-MM-DD') AS next_run_date,
            is_active
     FROM task_recurrences
     WHERE id = $1
     FOR UPDATE`,
    [recurrenceId],
  );
  const r = rows[0];
  if (!r || !r.is_active || r.spawn_mode !== "after_completion") return null;

  const today = todayIST(now);
  const nextDate = computeNextRunDate(toRule(r), today);
  if (!nextDate) {
    await tx.query("UPDATE task_recurrences SET is_active = false, next_run_date = NULL, updated_at = now() WHERE id = $1", [r.id]);
    return null;
  }

  const { rows: inserted } = await tx.query<{ id: string }>(
    `INSERT INTO tasks (
       title, description, category_id, priority_id, owner_id, created_by, client_id,
       due_date, follow_up_every_days, recurrence_id, recurrence_date
     )
     SELECT $1,$2,c.id,p.id,$5,$6,$7,$8::date,$9,$10,$8::date
     FROM (SELECT COALESCE((SELECT id FROM task_categories WHERE id = $3 AND is_active), (SELECT id FROM task_categories WHERE is_active ORDER BY sort_order, id LIMIT 1)) AS id) c,
          (SELECT COALESCE((SELECT id FROM task_priorities WHERE id = $4 AND is_active), (SELECT id FROM task_priorities WHERE is_active ORDER BY rank, id LIMIT 1)) AS id) p
     WHERE c.id IS NOT NULL AND p.id IS NOT NULL
     ON CONFLICT (recurrence_id, recurrence_date) WHERE recurrence_id IS NOT NULL DO NOTHING
     RETURNING id`,
    [r.title, r.description, r.category_id, r.priority_id, r.owner_id, r.created_by, r.client_id, nextDate, r.follow_up_every_days, r.id],
  );

  const nextCount = r.occurrences_created + 1;
  const hasMore = computeNextRunDate({ ...toRule(r), occurrencesCreated: nextCount }, nextDate) !== null;
  await tx.query(
    `UPDATE task_recurrences
     SET occurrences_created = $1, next_run_date = NULL, is_active = $2, updated_at = now()
     WHERE id = $3`,
    [nextCount, hasMore, r.id],
  );

  if (inserted[0]) {
    await logActivity(
      {
        entityType: "task",
        entityId: inserted[0].id,
        clientId: r.client_id,
        action: "auto_created",
        summary: `Raised next recurring task "${r.title}"`,
        actorId: null,
      },
      tx,
    );
    return inserted[0].id;
  }
  return null;
}

export async function listRecurrences(actor: CurrentUser): Promise<{ items: RecurrenceRow[] }> {
  const scope = scopeSql(actor, "r", 1);
  const items = await db.query<RecurrenceRow>(
    `SELECT r.id, r.title, r.description,
            r.category_id, c.name AS category_name, c.colour AS category_colour,
            r.priority_id, p.name AS priority_name, p.colour AS priority_colour,
            CASE WHEN o.is_active THEN r.owner_id END AS owner_id,
            CASE WHEN o.is_active THEN o.name END AS owner_name,
            r.created_by, r.client_id, cl.display_name AS client_name,
            r.follow_up_every_days, r.frequency, r.interval_count, r.weekdays, r.month_day,
            r.spawn_mode, to_char(r.start_date, 'YYYY-MM-DD') AS start_date,
            to_char(r.end_date, 'YYYY-MM-DD') AS end_date,
            r.max_occurrences, r.occurrences_created,
            to_char(r.next_run_date, 'YYYY-MM-DD') AS next_run_date,
            r.is_active,
            to_char(r.created_at AT TIME ZONE 'UTC', 'YYYY-MM-DD"T"HH24:MI:SS.MS"Z"') AS created_at,
            to_char(r.updated_at AT TIME ZONE 'UTC', 'YYYY-MM-DD"T"HH24:MI:SS.MS"Z"') AS updated_at
     FROM task_recurrences r
     JOIN task_categories c ON c.id = r.category_id
     JOIN task_priorities p ON p.id = r.priority_id
     LEFT JOIN users o ON o.id = r.owner_id
     LEFT JOIN clients cl ON cl.id = r.client_id
     WHERE ${scope.sql}
     ORDER BY r.is_active DESC, r.next_run_date ASC NULLS LAST, r.created_at DESC`,
    scope.values,
  );
  return { items };
}

export async function updateRecurrence(id: string, input: UpdateRecurrenceInput, actor: CurrentUser, now: Date = new Date()): Promise<void> {
  await db.transaction(async (tx) => {
    const { rows } = await tx.query<RawRecurrenceRow>(
      `SELECT r.id, r.title, r.description, r.category_id, r.priority_id, r.owner_id,
              COALESCE(o.is_active, false) AS owner_active, r.created_by, r.client_id,
              r.follow_up_every_days, r.frequency, r.interval_count, r.weekdays, r.month_day, r.spawn_mode,
              to_char(r.start_date, 'YYYY-MM-DD') AS start_date,
              to_char(r.end_date, 'YYYY-MM-DD') AS end_date,
              r.max_occurrences, r.occurrences_created,
              to_char(r.next_run_date, 'YYYY-MM-DD') AS next_run_date,
              r.is_active
       FROM task_recurrences r LEFT JOIN users o ON o.id = r.owner_id
       WHERE r.id = $1 FOR UPDATE OF r`,
      [id],
    );
    const cur = rows[0];
    const access: TaskAccess | null = cur ? { ownerId: cur.owner_id, ownerActive: cur.owner_active, createdBy: cur.created_by } : null;
    if (!cur || !access || !canViewTask(actor, access)) throw notFound();
    if (!canEditTask(actor, access)) throw new AppError("You cannot edit this recurring schedule", 403, "FORBIDDEN");

    if (input.ownerId !== undefined && input.ownerId !== cur.owner_id && !canAssign(actor)) {
      throw new AppError("You do not have permission to reassign this schedule", 403, "FORBIDDEN");
    }

    const nextActive = input.isActive ?? cur.is_active;
    const nextSpawnMode = input.spawnMode ?? cur.spawn_mode;
    let nextRunDate = cur.next_run_date;
    if (!nextActive) {
      nextRunDate = null;
    } else if (nextSpawnMode === "on_schedule" && !nextRunDate) {
      const today = todayIST(now);
      nextRunDate = computeNextRunDate(
        {
          ...toRule(cur),
          intervalCount: input.intervalCount ?? cur.interval_count,
          weekdays: input.weekdays !== undefined ? input.weekdays : cur.weekdays,
          monthDay: input.monthDay !== undefined ? input.monthDay : cur.month_day,
          endDate: input.endDate !== undefined ? input.endDate : cur.end_date,
          maxOccurrences: input.maxOccurrences !== undefined ? input.maxOccurrences : cur.max_occurrences,
        },
        today,
      );
    }

    await tx.query(
      `UPDATE task_recurrences
       SET title = $1, description = $2, category_id = $3, priority_id = $4, owner_id = $5, client_id = $6,
           interval_count = $7, weekdays = $8, month_day = $9, spawn_mode = $10, end_date = $11::date,
           max_occurrences = $12, is_active = $13, next_run_date = $14::date, updated_at = now()
       WHERE id = $15`,
      [
        input.title ?? cur.title,
        input.description !== undefined ? input.description : cur.description,
        input.categoryId ?? cur.category_id,
        input.priorityId ?? cur.priority_id,
        input.ownerId !== undefined ? input.ownerId : cur.owner_id,
        input.clientId !== undefined ? input.clientId : cur.client_id,
        input.intervalCount ?? cur.interval_count,
        input.weekdays !== undefined ? input.weekdays : cur.weekdays,
        input.monthDay !== undefined ? input.monthDay : cur.month_day,
        nextSpawnMode,
        input.endDate !== undefined ? input.endDate : cur.end_date,
        input.maxOccurrences !== undefined ? input.maxOccurrences : cur.max_occurrences,
        nextActive,
        nextRunDate,
        id,
      ],
    );
  });
}

export async function stopRecurrence(id: string, actor: CurrentUser): Promise<void> {
  await updateRecurrence(id, { isActive: false }, actor);
}
