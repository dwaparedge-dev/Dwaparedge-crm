import { describe, expect, it } from "vitest";
import {
  PURCHASE_FILE_MAX_BYTES,
  purchaseFileExtension,
  purchaseInvoiceSchema,
  uploadUrlRequestSchema,
} from "../src/features/purchase-invoices/schema";

describe("purchaseInvoiceSchema", () => {
  const base = {
    vendorName: "Acme Cloud Pvt Ltd",
    vendorGstin: "27AABCU9603R1ZM",
    invoiceNumber: "INV-2026-01",
    invoiceDate: "2026-12-01",
    category: "software" as const,
    supplyType: "intra" as const,
    subtotal: 1000,
    cgstAmount: 90,
    sgstAmount: 90,
    igstAmount: 0,
    itcEligible: true,
  };

  it("accepts valid intra-state invoice and uppercases GSTIN", () => {
    const parsed = purchaseInvoiceSchema.parse({ ...base, vendorGstin: "27aabcu9603r1zm" });
    expect(parsed.vendorGstin).toBe("27AABCU9603R1ZM");
  });

  it("accepts OIDAR / foreign 15-character GSTINs", () => {
    const parsed = purchaseInvoiceSchema.parse({ ...base, vendorGstin: "9924USA29003OSI", supplyType: "inter", cgstAmount: 0, sgstAmount: 0, igstAmount: 180 });
    expect(parsed.vendorGstin).toBe("9924USA29003OSI");
  });

  it("accepts blank GSTIN for unregistered vendors as null", () => {
    const parsed = purchaseInvoiceSchema.parse({ ...base, vendorGstin: "  " });
    expect(parsed.vendorGstin).toBeNull();
  });

  it("rejects invalid GSTIN", () => {
    expect(() => purchaseInvoiceSchema.parse({ ...base, vendorGstin: "INVALID123" })).toThrow();
  });

  it("rejects IGST on intra-state supply and CGST/SGST on inter-state supply", () => {
    expect(() => purchaseInvoiceSchema.parse({ ...base, supplyType: "intra", igstAmount: 180 })).toThrow();
    expect(() =>
      purchaseInvoiceSchema.parse({ ...base, supplyType: "inter", cgstAmount: 90, sgstAmount: 0, igstAmount: 180 }),
    ).toThrow();
  });
});

describe("uploadUrlRequestSchema", () => {
  it("accepts files up to 15 MB and extracts extensions", () => {
    expect(uploadUrlRequestSchema.parse({ fileName: "bill.PDF", sizeBytes: PURCHASE_FILE_MAX_BYTES }).fileName).toBe("bill.PDF");
    expect(purchaseFileExtension("bill.PDF")).toBe("pdf");
  });

  it("rejects oversized or empty files", () => {
    expect(() => uploadUrlRequestSchema.parse({ fileName: "bill.pdf", sizeBytes: 0 })).toThrow();
    expect(() => uploadUrlRequestSchema.parse({ fileName: "bill.pdf", sizeBytes: PURCHASE_FILE_MAX_BYTES + 1 })).toThrow();
  });
});
