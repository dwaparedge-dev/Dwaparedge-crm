-- Migration 0023: Allow 15-character OIDAR / foreign / special GSTINs (e.g., 9924USA29003OSI)
ALTER TABLE vendors DROP CONSTRAINT IF EXISTS vendors_gstin_check;
ALTER TABLE vendors ADD CONSTRAINT vendors_gstin_check CHECK (gstin ~ '^[0-9]{2}[A-Z0-9]{13}$');

ALTER TABLE purchase_invoices DROP CONSTRAINT IF EXISTS purchase_invoices_vendor_gstin_check;
ALTER TABLE purchase_invoices ADD CONSTRAINT purchase_invoices_vendor_gstin_check CHECK (vendor_gstin ~ '^[0-9]{2}[A-Z0-9]{13}$');
