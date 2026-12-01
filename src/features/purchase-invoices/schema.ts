import { z } from "zod";
import { optionalPlainText, pageParams, plainText, uuid } from "@/lib/validation";

export const PURCHASE_CATEGORIES = [
  "software",
  "office",
  "professional",
  "hardware",
  "travel",
  "marketing",
  "utilities",
  "other",
] as const;
export type PurchaseCategory = (typeof PURCHASE_CATEGORIES)[number];

export const PURCHASE_CATEGORY_LABEL: Record<PurchaseCategory, string> = {
  software: "Software & SaaS",
  office: "Office & Rent",
  professional: "Professional Fees",
  hardware: "Hardware & Equipment",
  travel: "Travel & Conveyance",
  marketing: "Marketing & Ads",
  utilities: "Utilities & Internet",
  other: "Other",
};

export const SUPPLY_TYPES = ["intra", "inter"] as const;
export type SupplyType = (typeof SUPPLY_TYPES)[number];

export const PURCHASE_FILE_MAX_BYTES = 4 * 1024 * 1024; // 4 MB (proxied through Next.js to Supabase Storage)

export const PURCHASE_MIME_BY_EXT: Record<string, string> = {
  pdf: "application/pdf",
  png: "image/png",
  jpg: "image/jpeg",
  jpeg: "image/jpeg",
  webp: "image/webp",
};

export function purchaseFileExtension(fileName: string): string {
  const dot = fileName.lastIndexOf(".");
  return dot >= 0 ? fileName.slice(dot + 1).toLowerCase() : "";
}

const DATE_RE = /^\d{4}-\d{2}-\d{2}$/;
const GSTIN_RE = /^[0-9]{2}[A-Z0-9]{13}$/;

const blankToNull = (v: unknown) => (v === "" ? null : v);
const blankToUndefined = (v: unknown) => (v === "" ? undefined : v);

const moneyField = z.coerce
  .number()
  .finite()
  .min(0, "Amount cannot be negative")
  .max(999_999_999.99, "Amount is too large")
  .transform((n) => Math.round(n * 100) / 100);

export const uploadUrlRequestSchema = z.object({
  fileName: plainText("File name", 200),
  sizeBytes: z.number().int().min(1, "File is empty").max(PURCHASE_FILE_MAX_BYTES, "File must be 15 MB or smaller"),
});

const purchaseInvoiceFields = {
  vendorId: z.preprocess(blankToNull, uuid.nullable()).optional(),
  vendorName: plainText("Vendor name", 200),
  vendorGstin: z.preprocess(
    (v) => (typeof v === "string" ? (v.trim() === "" ? null : v.trim().toUpperCase()) : v),
    z.string().regex(GSTIN_RE, "Enter a valid 15-character GSTIN").nullable(),
  ).optional(),
  invoiceNumber: plainText("Invoice number", 80),
  invoiceDate: z.string().regex(DATE_RE, "Use a valid date (YYYY-MM-DD)"),
  category: z.enum(PURCHASE_CATEGORIES).default("other"),
  supplyType: z.enum(SUPPLY_TYPES).default("intra"),
  subtotal: moneyField,
  cgstAmount: moneyField.default(0),
  sgstAmount: moneyField.default(0),
  igstAmount: moneyField.default(0),
  itcEligible: z.boolean().default(true),
  reverseCharge: z.boolean().default(false),
  notes: z.preprocess((v) => (v === "" ? null : v), optionalPlainText(2000).nullable()).optional(),
  storageKey: z.preprocess(blankToNull, z.string().max(500).nullable()).optional(),
  fileName: z.preprocess(blankToNull, z.string().max(200).nullable()).optional(),
  mimeType: z.preprocess(blankToNull, z.string().max(120).nullable()).optional(),
  sizeBytes: z.preprocess(blankToNull, z.number().int().positive().max(PURCHASE_FILE_MAX_BYTES).nullable()).optional(),
};

export const purchaseInvoiceSchema = z
  .object(purchaseInvoiceFields)
  .superRefine((v, ctx) => {
    if (v.supplyType === "intra" && v.igstAmount > 0) {
      ctx.addIssue({ code: "custom", path: ["igstAmount"], message: "Intra-state supply cannot have IGST" });
    }
    if (v.supplyType === "inter" && (v.cgstAmount > 0 || v.sgstAmount > 0)) {
      ctx.addIssue({ code: "custom", path: ["cgstAmount"], message: "Inter-state supply uses IGST, not CGST/SGST" });
    }
  });

export type PurchaseInvoiceInput = z.infer<typeof purchaseInvoiceSchema>;

export const updatePurchaseInvoiceSchema = z
  .object(purchaseInvoiceFields)
  .partial()
  .refine((v) => Object.values(v).some((x) => x !== undefined), { message: "Nothing to update" });
export type UpdatePurchaseInvoiceInput = z.infer<typeof updatePurchaseInvoiceSchema>;

export const listPurchaseInvoicesSchema = pageParams.extend({
  from: z.preprocess(blankToUndefined, z.string().regex(DATE_RE).optional()),
  to: z.preprocess(blankToUndefined, z.string().regex(DATE_RE).optional()),
  search: optionalPlainText(100),
  category: z.preprocess(blankToUndefined, z.enum(PURCHASE_CATEGORIES).optional()),
  itcEligible: z.preprocess(
    (v) => (v === "true" ? true : v === "false" ? false : v === "" ? undefined : v),
    z.boolean().optional(),
  ),
});
export type ListPurchaseInvoicesParams = z.infer<typeof listPurchaseInvoicesSchema>;
