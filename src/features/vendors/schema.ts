import { z } from "zod";
import { optionalPlainText, pageParams, plainText } from "@/lib/validation";
import { PURCHASE_CATEGORIES, SUPPLY_TYPES } from "@/features/purchase-invoices/schema";

const GSTIN_RE = /^[0-9]{2}[A-Z0-9]{13}$/;
const PAN_RE = /^[A-Z]{5}[0-9]{4}[A-Z]$/;

const blankToNullUpper = (v: unknown) =>
  typeof v === "string" ? (v.trim() === "" ? null : v.trim().toUpperCase()) : v;

const nullableText = (max: number) =>
  z.preprocess((v) => (v === "" ? null : v), optionalPlainText(max).nullable()).optional();

const vendorFields = {
  name: plainText("Vendor name", 200),
  gstin: z
    .preprocess(blankToNullUpper, z.string().regex(GSTIN_RE, "Enter a valid 15-character GSTIN").nullable())
    .optional(),
  pan: z
    .preprocess(blankToNullUpper, z.string().regex(PAN_RE, "Enter a valid 10-character PAN").nullable())
    .optional(),
  email: nullableText(200),
  phone: nullableText(40),
  address: nullableText(500),
  defaultSupplyType: z.enum(SUPPLY_TYPES).default("intra"),
  defaultCategory: z.enum(PURCHASE_CATEGORIES).default("other"),
  defaultReverseCharge: z.boolean().default(false),
  notes: nullableText(2000),
  isActive: z.boolean().default(true),
};

export const vendorSchema = z.object(vendorFields);
export type VendorInput = z.infer<typeof vendorSchema>;

export const updateVendorSchema = z
  .object(vendorFields)
  .partial()
  .refine((v) => Object.values(v).some((x) => x !== undefined), { message: "Nothing to update" });
export type UpdateVendorInput = z.infer<typeof updateVendorSchema>;

export const listVendorsSchema = pageParams.extend({
  search: optionalPlainText(100),
  activeOnly: z.preprocess((v) => v === "true", z.boolean().default(false)),
});
export type ListVendorsParams = z.infer<typeof listVendorsSchema>;
