import "server-only";
import { randomUUID } from "node:crypto";
import { db } from "@/lib/db";
import { logActivity } from "@/lib/activity";
import { AppError } from "@/lib/auth/errors";
import { todayIST } from "@/lib/dates";
import { createSignedDownloadUrl, createSignedUploadUrl, deleteStorageObject } from "@/lib/supabase-storage";
import { likePattern } from "@/lib/validation";
import {
  PURCHASE_CATEGORY_LABEL,
  PURCHASE_MIME_BY_EXT,
  purchaseFileExtension,
  type ListPurchaseInvoicesParams,
  type PurchaseCategory,
  type PurchaseInvoiceInput,
  type SupplyType,
  type UpdatePurchaseInvoiceInput,
} from "./schema";

export interface PurchaseInvoiceRow {
  id: string;
  vendor_id: string | null;
  vendor_name: string;
  vendor_gstin: string | null;
  invoice_number: string;
  invoice_date: string;
  category: PurchaseCategory;
  supply_type: SupplyType;
  subtotal: string;
  cgst_amount: string;
  sgst_amount: string;
  igst_amount: string;
  tax_total: string;
  total: string;
  itc_eligible: boolean;
  reverse_charge: boolean;
  notes: string | null;
  storage_key: string | null;
  file_name: string | null;
  mime_type: string | null;
  size_bytes: number | null;
  created_by: string | null;
  created_by_name: string | null;
  created_at: string;
  updated_at: string;
}

export interface PurchaseInvoiceSummary {
  count: number;
  subtotal: number;
  cgstTotal: number;
  sgstTotal: number;
  igstTotal: number;
  taxTotal: number;
  total: number;
  itcEligibleTax: number;
}

const SELECT_COLS = `
  SELECT p.id, p.vendor_id, p.vendor_name, p.vendor_gstin, p.invoice_number,
         to_char(p.invoice_date, 'YYYY-MM-DD') AS invoice_date,
         p.category, p.supply_type,
         p.subtotal::text, p.cgst_amount::text, p.sgst_amount::text, p.igst_amount::text,
         p.tax_total::text, p.total::text,
         p.itc_eligible, p.reverse_charge, p.notes,
         p.storage_key, p.file_name, p.mime_type, p.size_bytes,
         p.created_by, u.name AS created_by_name,
         to_char(p.created_at AT TIME ZONE 'UTC', 'YYYY-MM-DD"T"HH24:MI:SS.MS"Z"') AS created_at,
         to_char(p.updated_at AT TIME ZONE 'UTC', 'YYYY-MM-DD"T"HH24:MI:SS.MS"Z"') AS updated_at
  FROM purchase_invoices p
  LEFT JOIN users u ON u.id = p.created_by`;

const round2 = (n: number) => Math.round(n * 100) / 100;

function computeTotals(input: { subtotal: number; cgstAmount: number; sgstAmount: number; igstAmount: number }) {
  const taxTotal = round2(input.cgstAmount + input.sgstAmount + input.igstAmount);
  const total = round2(input.subtotal + taxTotal);
  return { taxTotal, total };
}

function buildWhere(p: Pick<ListPurchaseInvoicesParams, "from" | "to" | "search" | "category" | "itcEligible">) {
  const where: string[] = ["TRUE"];
  const values: unknown[] = [];
  const add = (v: unknown) => {
    values.push(v);
    return `$${values.length}`;
  };

  if (p.from) where.push(`p.invoice_date >= ${add(p.from)}::date`);
  if (p.to) where.push(`p.invoice_date <= ${add(p.to)}::date`);
  if (p.category) where.push(`p.category = ${add(p.category)}`);
  if (p.itcEligible !== undefined) where.push(`p.itc_eligible = ${add(p.itcEligible)}`);
  if (p.search) {
    const s = add(likePattern(p.search));
    where.push(`(p.vendor_name ILIKE ${s} OR COALESCE(p.vendor_gstin, '') ILIKE ${s} OR p.invoice_number ILIKE ${s})`);
  }

  return { sql: where.join(" AND "), values };
}

/**
 * Generates a signed upload URL for a purchase invoice file (PDF or image) in Supabase Storage.
 */
export async function requestPurchaseUploadUrl(fileName: string) {
  const ext = purchaseFileExtension(fileName);
  const mimeType = PURCHASE_MIME_BY_EXT[ext];
  if (!mimeType) {
    throw new AppError("Upload a PDF or image (PNG, JPG, WEBP)", 422, "VALIDATION_ERROR");
  }
  const today = todayIST();
  const [year, month] = today.split("-");
  const storageKey = `${year}/${month}/${randomUUID()}.${ext}`;
  const signed = await createSignedUploadUrl(storageKey);
  return {
    ...signed,
    storageKey,
    mimeType,
  };
}

export async function listPurchaseInvoices(p: ListPurchaseInvoicesParams): Promise<{
  items: PurchaseInvoiceRow[];
  total: number;
  page: number;
  pageSize: number;
  summary: PurchaseInvoiceSummary;
}> {
  const filter = buildWhere(p);
  const summaryRow = await db.queryOne<{
    cnt: string;
    subtotal: string;
    cgst: string;
    sgst: string;
    igst: string;
    tax: string;
    total: string;
    itc_tax: string;
  }>(
    `SELECT count(*)::text AS cnt,
            COALESCE(sum(p.subtotal), 0)::text AS subtotal,
            COALESCE(sum(p.cgst_amount), 0)::text AS cgst,
            COALESCE(sum(p.sgst_amount), 0)::text AS sgst,
            COALESCE(sum(p.igst_amount), 0)::text AS igst,
            COALESCE(sum(p.tax_total), 0)::text AS tax,
            COALESCE(sum(p.total), 0)::text AS total,
            COALESCE(sum(p.tax_total) FILTER (WHERE p.itc_eligible), 0)::text AS itc_tax
     FROM purchase_invoices p
     WHERE ${filter.sql}`,
    filter.values,
  );

  const values = [...filter.values, p.pageSize, (p.page - 1) * p.pageSize];
  const limitParam = `$${values.length - 1}`;
  const offsetParam = `$${values.length}`;

  const items = await db.query<PurchaseInvoiceRow>(
    `${SELECT_COLS} WHERE ${filter.sql} ORDER BY p.invoice_date DESC, p.created_at DESC, p.id DESC LIMIT ${limitParam} OFFSET ${offsetParam}`,
    values,
  );

  const count = Number(summaryRow?.cnt ?? 0);
  return {
    items,
    total: count,
    page: p.page,
    pageSize: p.pageSize,
    summary: {
      count,
      subtotal: Number(summaryRow?.subtotal ?? 0),
      cgstTotal: Number(summaryRow?.cgst ?? 0),
      sgstTotal: Number(summaryRow?.sgst ?? 0),
      igstTotal: Number(summaryRow?.igst ?? 0),
      taxTotal: Number(summaryRow?.tax ?? 0),
      total: Number(summaryRow?.total ?? 0),
      itcEligibleTax: Number(summaryRow?.itc_tax ?? 0),
    },
  };
}

export async function getPurchaseInvoice(id: string): Promise<PurchaseInvoiceRow> {
  const row = await db.queryOne<PurchaseInvoiceRow>(`${SELECT_COLS} WHERE p.id = $1`, [id]);
  if (!row) throw new AppError("Purchase invoice not found", 404, "NOT_FOUND");
  return row;
}

export async function createPurchaseInvoice(input: PurchaseInvoiceInput, actorId: string): Promise<{ id: string }> {
  const { taxTotal, total } = computeTotals(input);
  try {
    return await db.transaction(async (tx) => {
      let vendorName = input.vendorName;
      let vendorGstin = input.vendorGstin ?? null;
      if (input.vendorId) {
        const v = await tx.query<{ name: string; gstin: string | null }>(
          "SELECT name, gstin FROM vendors WHERE id = $1",
          [input.vendorId],
        );
        if (!v.rows[0]) throw new AppError("Selected vendor not found", 422, "VALIDATION_ERROR");
        vendorName = v.rows[0].name;
        vendorGstin = v.rows[0].gstin;
      }

      const { rows } = await tx.query<{ id: string }>(
        `INSERT INTO purchase_invoices (
           vendor_id, vendor_name, vendor_gstin, invoice_number, invoice_date, category, supply_type,
           subtotal, cgst_amount, sgst_amount, igst_amount, tax_total, total, itc_eligible, reverse_charge, notes,
           storage_key, file_name, mime_type, size_bytes, created_by
         ) VALUES ($1,$2,$3,$4,$5::date,$6,$7,$8,$9,$10,$11,$12,$13,$14,$15,$16,$17,$18,$19,$20,$21)
         RETURNING id`,
        [
          input.vendorId ?? null,
          vendorName,
          vendorGstin,
          input.invoiceNumber,
          input.invoiceDate,
          input.category,
          input.supplyType,
          input.subtotal,
          input.cgstAmount,
          input.sgstAmount,
          input.igstAmount,
          taxTotal,
          total,
          input.itcEligible,
          input.reverseCharge,
          input.notes ?? null,
          input.storageKey ?? null,
          input.fileName ?? null,
          input.mimeType ?? null,
          input.sizeBytes ?? null,
          actorId,
        ],
      );
      const id = rows[0]!.id;
      await logActivity(
        {
          entityType: "purchase_invoice",
          entityId: id,
          action: "created",
          summary: `Recorded purchase invoice ${input.invoiceNumber} from ${vendorName}`,
          actorId,
        },
        tx,
      );
      return { id };
    });
  } catch (e: unknown) {
    if (typeof e === "object" && e !== null && "code" in e && (e as { code?: string }).code === "23505") {
      throw new AppError("A purchase invoice with this vendor, invoice number, and date already exists", 409, "DUPLICATE");
    }
    throw e;
  }
}

export async function updatePurchaseInvoice(id: string, input: UpdatePurchaseInvoiceInput, actorId: string): Promise<void> {
  let oldStorageKeyToDelete: string | null = null;
  try {
    await db.transaction(async (tx) => {
      const { rows } = await tx.query<PurchaseInvoiceRow>(`${SELECT_COLS} WHERE p.id = $1 FOR UPDATE OF p`, [id]);
      const cur = rows[0];
      if (!cur) throw new AppError("Purchase invoice not found", 404, "NOT_FOUND");

      const supplyType = input.supplyType ?? cur.supply_type;
      const subtotal = input.subtotal ?? Number(cur.subtotal);
      const cgstAmount = supplyType === "inter" ? 0 : (input.cgstAmount ?? Number(cur.cgst_amount));
      const sgstAmount = supplyType === "inter" ? 0 : (input.sgstAmount ?? Number(cur.sgst_amount));
      const igstAmount = supplyType === "intra" ? 0 : (input.igstAmount ?? Number(cur.igst_amount));
      const { taxTotal, total } = computeTotals({ subtotal, cgstAmount, sgstAmount, igstAmount });

      const nextStorageKey = input.storageKey !== undefined ? input.storageKey : cur.storage_key;
      if (cur.storage_key && nextStorageKey !== cur.storage_key) {
        oldStorageKeyToDelete = cur.storage_key;
      }

      const nextVendorId = input.vendorId !== undefined ? input.vendorId : cur.vendor_id;
      let nextVendorName = input.vendorName ?? cur.vendor_name;
      let nextVendorGstin = input.vendorGstin !== undefined ? input.vendorGstin : cur.vendor_gstin;
      if (input.vendorId) {
        const v = await tx.query<{ name: string; gstin: string | null }>(
          "SELECT name, gstin FROM vendors WHERE id = $1",
          [input.vendorId],
        );
        if (!v.rows[0]) throw new AppError("Selected vendor not found", 422, "VALIDATION_ERROR");
        nextVendorName = v.rows[0].name;
        nextVendorGstin = v.rows[0].gstin;
      }

      await tx.query(
        `UPDATE purchase_invoices
         SET vendor_id = $1, vendor_name = $2, vendor_gstin = $3, invoice_number = $4, invoice_date = $5::date,
             category = $6, supply_type = $7, subtotal = $8, cgst_amount = $9, sgst_amount = $10,
             igst_amount = $11, tax_total = $12, total = $13, itc_eligible = $14, reverse_charge = $15, notes = $16,
             storage_key = $17, file_name = $18, mime_type = $19, size_bytes = $20, updated_at = now()
         WHERE id = $21`,
        [
          nextVendorId,
          nextVendorName,
          nextVendorGstin,
          input.invoiceNumber ?? cur.invoice_number,
          input.invoiceDate ?? cur.invoice_date,
          input.category ?? cur.category,
          supplyType,
          subtotal,
          cgstAmount,
          sgstAmount,
          igstAmount,
          taxTotal,
          total,
          input.itcEligible ?? cur.itc_eligible,
          input.reverseCharge ?? cur.reverse_charge,
          input.notes !== undefined ? input.notes : cur.notes,
          nextStorageKey,
          input.fileName !== undefined ? input.fileName : cur.file_name,
          input.mimeType !== undefined ? input.mimeType : cur.mime_type,
          input.sizeBytes !== undefined ? input.sizeBytes : cur.size_bytes,
          id,
        ],
      );

      await logActivity(
        {
          entityType: "purchase_invoice",
          entityId: id,
          action: "edited",
          summary: `Updated purchase invoice ${input.invoiceNumber ?? cur.invoice_number}`,
          actorId,
        },
        tx,
      );
    });
  } catch (e: unknown) {
    if (typeof e === "object" && e !== null && "code" in e && (e as { code?: string }).code === "23505") {
      throw new AppError("A purchase invoice with this vendor, invoice number, and date already exists", 409, "DUPLICATE");
    }
    throw e;
  }

  if (oldStorageKeyToDelete) {
    await deleteStorageObject(oldStorageKeyToDelete);
  }
}

export async function deletePurchaseInvoice(id: string, actorId: string): Promise<void> {
  const deleted = await db.transaction(async (tx) => {
    const { rows } = await tx.query<{ id: string; vendor_name: string; invoice_number: string; storage_key: string | null }>(
      "DELETE FROM purchase_invoices WHERE id = $1 RETURNING id, vendor_name, invoice_number, storage_key",
      [id],
    );
    const cur = rows[0];
    if (!cur) throw new AppError("Purchase invoice not found", 404, "NOT_FOUND");
    await logActivity(
      {
        entityType: "purchase_invoice",
        entityId: id,
        action: "deleted",
        summary: `Deleted purchase invoice ${cur.invoice_number} (${cur.vendor_name})`,
        actorId,
      },
      tx,
    );
    return cur;
  });

  if (deleted.storage_key) {
    await deleteStorageObject(deleted.storage_key);
  }
}

export async function getPurchaseInvoiceDownloadUrl(id: string, download: boolean): Promise<{ url: string; fileName: string }> {
  const row = await db.queryOne<{ storage_key: string | null; file_name: string | null }>(
    "SELECT storage_key, file_name FROM purchase_invoices WHERE id = $1",
    [id],
  );
  if (!row) throw new AppError("Purchase invoice not found", 404, "NOT_FOUND");
  if (!row.storage_key) throw new AppError("No file attached to this purchase invoice", 404, "NOT_FOUND");
  const fileName = row.file_name ?? "purchase-invoice";
  const url = await createSignedDownloadUrl(row.storage_key, 60, download ? fileName : undefined);
  return { url, fileName };
}

function csvCell(v: string | number | boolean | null | undefined): string {
  const s = v === null || v === undefined ? "" : String(v);
  if (/[",\n\r]/.test(s)) return `"${s.replace(/"/g, '""')}"`;
  return s;
}

export async function exportPurchaseInvoicesCsv(p: Pick<ListPurchaseInvoicesParams, "from" | "to" | "search" | "category" | "itcEligible">): Promise<string> {
  const filter = buildWhere(p);
  const rows = await db.query<PurchaseInvoiceRow>(
    `${SELECT_COLS} WHERE ${filter.sql} ORDER BY p.invoice_date ASC, p.invoice_number ASC`,
    filter.values,
  );

  const header = [
    "Invoice Date",
    "Invoice Number",
    "Vendor Name",
    "Vendor GSTIN",
    "Category",
    "Supply Type",
    "Taxable Value",
    "CGST",
    "SGST",
    "IGST",
    "Total Tax",
    "Total Amount",
    "ITC Eligible",
    "Reverse Charge (RCM)",
    "File Attached",
    "Notes",
  ].join(",");

  const lines = rows.map((r) =>
    [
      csvCell(r.invoice_date),
      csvCell(r.invoice_number),
      csvCell(r.vendor_name),
      csvCell(r.vendor_gstin ?? ""),
      csvCell(PURCHASE_CATEGORY_LABEL[r.category] ?? r.category),
      csvCell(r.supply_type === "intra" ? "Intra-state" : "Inter-state"),
      csvCell(r.subtotal),
      csvCell(r.cgst_amount),
      csvCell(r.sgst_amount),
      csvCell(r.igst_amount),
      csvCell(r.tax_total),
      csvCell(r.total),
      csvCell(r.itc_eligible ? "Yes" : "No"),
      csvCell(r.reverse_charge ? "Yes" : "No"),
      csvCell(r.file_name ?? ""),
      csvCell(r.notes ?? ""),
    ].join(","),
  );

  return [header, ...lines].join("\r\n");
}
