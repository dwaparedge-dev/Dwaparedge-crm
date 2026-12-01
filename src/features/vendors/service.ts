import "server-only";
import { db } from "@/lib/db";
import { logActivity } from "@/lib/activity";
import { AppError } from "@/lib/auth/errors";
import { likePattern } from "@/lib/validation";
import type { PurchaseCategory, SupplyType } from "@/features/purchase-invoices/schema";
import type { ListVendorsParams, UpdateVendorInput, VendorInput } from "./schema";

export interface VendorRow {
  id: string;
  name: string;
  gstin: string | null;
  pan: string | null;
  email: string | null;
  phone: string | null;
  address: string | null;
  default_supply_type: SupplyType;
  default_category: PurchaseCategory;
  default_reverse_charge: boolean;
  notes: string | null;
  is_active: boolean;
  invoice_count: number;
  created_at: string;
  updated_at: string;
}

export interface VendorOption {
  id: string;
  name: string;
  gstin: string | null;
  default_supply_type: SupplyType;
  default_category: PurchaseCategory;
  default_reverse_charge: boolean;
}

export async function listVendorOptions(): Promise<{ items: VendorOption[] }> {
  const items = await db.query<VendorOption>(
    `SELECT id, name, gstin, default_supply_type, default_category, default_reverse_charge
     FROM vendors
     WHERE is_active = true
     ORDER BY lower(name), id`,
  );
  return { items };
}

export async function listVendors(p: ListVendorsParams): Promise<{
  items: VendorRow[];
  total: number;
  page: number;
  pageSize: number;
}> {
  const where: string[] = ["TRUE"];
  const values: unknown[] = [];
  const add = (v: unknown) => {
    values.push(v);
    return `$${values.length}`;
  };

  if (p.activeOnly) where.push("v.is_active = true");
  if (p.search) {
    const s = add(likePattern(p.search));
    where.push(`(v.name ILIKE ${s} OR COALESCE(v.gstin, '') ILIKE ${s} OR COALESCE(v.pan, '') ILIKE ${s})`);
  }

  const filter = where.join(" AND ");
  const countRow = await db.queryOne<{ n: string }>(`SELECT count(*)::text AS n FROM vendors v WHERE ${filter}`, values);
  const total = Number(countRow?.n ?? 0);

  values.push(p.pageSize, (p.page - 1) * p.pageSize);
  const limitParam = `$${values.length - 1}`;
  const offsetParam = `$${values.length}`;

  const items = await db.query<VendorRow>(
    `SELECT v.id, v.name, v.gstin, v.pan, v.email, v.phone, v.address,
            v.default_supply_type, v.default_category, v.default_reverse_charge, v.notes, v.is_active,
            (SELECT count(*)::int FROM purchase_invoices pi WHERE pi.vendor_id = v.id) AS invoice_count,
            to_char(v.created_at AT TIME ZONE 'UTC', 'YYYY-MM-DD"T"HH24:MI:SS.MS"Z"') AS created_at,
            to_char(v.updated_at AT TIME ZONE 'UTC', 'YYYY-MM-DD"T"HH24:MI:SS.MS"Z"') AS updated_at
     FROM vendors v
     WHERE ${filter}
     ORDER BY v.is_active DESC, lower(v.name), v.id
     LIMIT ${limitParam} OFFSET ${offsetParam}`,
    values,
  );

  return { items, total, page: p.page, pageSize: p.pageSize };
}

const PAN_RE = /^[A-Z]{5}[0-9]{4}[A-Z]$/;
const derivePan = (gstin: string | null): string | null => {
  if (!gstin) return null;
  const candidate = gstin.slice(2, 12);
  return PAN_RE.test(candidate) ? candidate : null;
};

export async function createVendor(input: VendorInput, actorId: string): Promise<VendorOption> {
  const gstin = input.gstin ?? null;
  const pan = input.pan ?? derivePan(gstin);
  try {
    return await db.transaction(async (tx) => {
      const { rows } = await tx.query<VendorOption>(
        `INSERT INTO vendors (name, gstin, pan, email, phone, address, default_supply_type, default_category, default_reverse_charge, notes, is_active, created_by)
         VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12)
         RETURNING id, name, gstin, default_supply_type, default_category, default_reverse_charge`,
        [
          input.name,
          gstin,
          pan,
          input.email ?? null,
          input.phone ?? null,
          input.address ?? null,
          input.defaultSupplyType,
          input.defaultCategory,
          input.defaultReverseCharge,
          input.notes ?? null,
          input.isActive,
          actorId,
        ],
      );
      const created = rows[0]!;
      await logActivity(
        {
          entityType: "vendor",
          entityId: created.id,
          action: "created",
          summary: `Added vendor "${created.name}"`,
          actorId,
        },
        tx,
      );
      return created;
    });
  } catch (e: unknown) {
    if (typeof e === "object" && e !== null && "code" in e && (e as { code?: string }).code === "23505") {
      throw new AppError("A vendor with this GSTIN already exists", 409, "DUPLICATE");
    }
    throw e;
  }
}

export async function updateVendor(id: string, input: UpdateVendorInput, actorId: string): Promise<void> {
  try {
    await db.transaction(async (tx) => {
      const { rows } = await tx.query<VendorRow>("SELECT * FROM vendors WHERE id = $1 FOR UPDATE", [id]);
      const cur = rows[0];
      if (!cur) throw new AppError("Vendor not found", 404, "NOT_FOUND");

      const nextGstin = input.gstin !== undefined ? input.gstin : cur.gstin;
      const nextPan = input.pan !== undefined ? input.pan : cur.pan ?? derivePan(nextGstin);

      await tx.query(
        `UPDATE vendors
         SET name = $1, gstin = $2, pan = $3, email = $4, phone = $5, address = $6,
             default_supply_type = $7, default_category = $8, default_reverse_charge = $9, notes = $10, is_active = $11, updated_at = now()
         WHERE id = $12`,
        [
          input.name ?? cur.name,
          nextGstin,
          nextPan,
          input.email !== undefined ? input.email : cur.email,
          input.phone !== undefined ? input.phone : cur.phone,
          input.address !== undefined ? input.address : cur.address,
          input.defaultSupplyType ?? cur.default_supply_type,
          input.defaultCategory ?? cur.default_category,
          input.defaultReverseCharge ?? cur.default_reverse_charge,
          input.notes !== undefined ? input.notes : cur.notes,
          input.isActive ?? cur.is_active,
          id,
        ],
      );

      await logActivity(
        {
          entityType: "vendor",
          entityId: id,
          action: "edited",
          summary: `Updated vendor "${input.name ?? cur.name}"`,
          actorId,
        },
        tx,
      );
    });
  } catch (e: unknown) {
    if (typeof e === "object" && e !== null && "code" in e && (e as { code?: string }).code === "23505") {
      throw new AppError("A vendor with this GSTIN already exists", 409, "DUPLICATE");
    }
    throw e;
  }
}

export async function deleteVendor(id: string, actorId: string): Promise<void> {
  try {
    await db.transaction(async (tx) => {
      const { rows } = await tx.query<{ id: string; name: string }>(
        "DELETE FROM vendors WHERE id = $1 RETURNING id, name",
        [id],
      );
      const deleted = rows[0];
      if (!deleted) throw new AppError("Vendor not found", 404, "NOT_FOUND");
      await logActivity(
        {
          entityType: "vendor",
          entityId: id,
          action: "deleted",
          summary: `Deleted vendor "${deleted.name}"`,
          actorId,
        },
        tx,
      );
    });
  } catch (e: unknown) {
    if (typeof e === "object" && e !== null && "code" in e && (e as { code?: string }).code === "23503") {
      throw new AppError("This vendor has purchase invoices. Mark it inactive instead.", 409, "IN_USE");
    }
    throw e;
  }
}
