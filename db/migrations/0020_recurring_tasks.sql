-- Migration 0020: Recurring tasks support
CREATE TABLE IF NOT EXISTS task_recurrences (
  id                  UUID        PRIMARY KEY DEFAULT gen_random_uuid(),
  title               TEXT        NOT NULL CHECK (char_length(title) BETWEEN 1 AND 200),
  description         TEXT        CHECK (char_length(description) <= 5000),
  category_id         UUID        NOT NULL REFERENCES task_categories(id) ON DELETE RESTRICT,
  priority_id         UUID        NOT NULL REFERENCES task_priorities(id) ON DELETE RESTRICT,
  owner_id            UUID        REFERENCES users(id) ON DELETE SET NULL,
  created_by          UUID        REFERENCES users(id) ON DELETE SET NULL,
  client_id           UUID        REFERENCES clients(id) ON DELETE SET NULL,
  follow_up_every_days INTEGER    CHECK (follow_up_every_days > 0),
  frequency           TEXT        NOT NULL CHECK (frequency IN ('daily','weekly','monthly','yearly')),
  interval_count      INTEGER     NOT NULL DEFAULT 1 CHECK (interval_count BETWEEN 1 AND 365),
  weekdays            SMALLINT[],
  month_day           SMALLINT    CHECK (month_day BETWEEN 1 AND 31),
  spawn_mode          TEXT        NOT NULL DEFAULT 'on_schedule' CHECK (spawn_mode IN ('on_schedule','after_completion')),
  start_date          DATE        NOT NULL,
  end_date            DATE,
  max_occurrences     INTEGER     CHECK (max_occurrences > 0),
  occurrences_created INTEGER     NOT NULL DEFAULT 0 CHECK (occurrences_created >= 0),
  next_run_date       DATE,
  is_active           BOOLEAN     NOT NULL DEFAULT true,
  created_at          TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at          TIMESTAMPTZ NOT NULL DEFAULT now(),
  CONSTRAINT task_recurrences_end_after_start CHECK (end_date IS NULL OR end_date >= start_date)
);

CREATE INDEX IF NOT EXISTS task_recurrences_due_idx
  ON task_recurrences (next_run_date)
  WHERE is_active = true AND next_run_date IS NOT NULL;
CREATE INDEX IF NOT EXISTS task_recurrences_owner_idx ON task_recurrences (owner_id);
CREATE INDEX IF NOT EXISTS task_recurrences_created_by_idx ON task_recurrences (created_by);

ALTER TABLE tasks
  ADD COLUMN IF NOT EXISTS recurrence_id UUID REFERENCES task_recurrences(id) ON DELETE SET NULL,
  ADD COLUMN IF NOT EXISTS recurrence_date DATE;

CREATE UNIQUE INDEX IF NOT EXISTS tasks_recurrence_date_uidx
  ON tasks (recurrence_id, recurrence_date)
  WHERE recurrence_id IS NOT NULL;
