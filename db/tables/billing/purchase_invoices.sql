-- Table: purchase_invoices
-- Inbound vendor bills / purchase invoices tracked for GST Input Tax Credit (ITC) and CA reconciliation.
-- Attached PDFs/images are stored in a private Supabase Storage bucket (`storage_key`); no raw BYTEA is stored here.
CREATE TABLE IF NOT EXISTS purchase_invoices (
  id             UUID          PRIMARY KEY DEFAULT gen_random_uuid(),
  vendor_id      UUID          REFERENCES vendors(id) ON DELETE RESTRICT,
  vendor_name    TEXT          NOT NULL CHECK (char_length(vendor_name) BETWEEN 1 AND 200),
  vendor_gstin   TEXT          CHECK (vendor_gstin ~ '^[0-9]{2}[A-Z0-9]{13}$'),
  invoice_number TEXT          NOT NULL CHECK (char_length(invoice_number) BETWEEN 1 AND 80),
  invoice_date   DATE          NOT NULL,
  category       TEXT          NOT NULL DEFAULT 'other' CHECK (category IN ('software','office','professional','hardware','travel','marketing','utilities','other')),
  supply_type    TEXT          NOT NULL DEFAULT 'intra' CHECK (supply_type IN ('intra','inter')),
  subtotal       NUMERIC(14,2) NOT NULL CHECK (subtotal >= 0),
  cgst_amount    NUMERIC(14,2) NOT NULL DEFAULT 0 CHECK (cgst_amount >= 0),
  sgst_amount    NUMERIC(14,2) NOT NULL DEFAULT 0 CHECK (sgst_amount >= 0),
  igst_amount    NUMERIC(14,2) NOT NULL DEFAULT 0 CHECK (igst_amount >= 0),
  tax_total      NUMERIC(14,2) NOT NULL DEFAULT 0 CHECK (tax_total >= 0),
  total          NUMERIC(14,2) NOT NULL CHECK (total >= 0),
  itc_eligible   BOOLEAN       NOT NULL DEFAULT true,
  reverse_charge BOOLEAN       NOT NULL DEFAULT false,
  notes          TEXT          CHECK (char_length(notes) <= 2000),
  storage_key    TEXT,
  file_name      TEXT,
  mime_type      TEXT,
  size_bytes     INTEGER       CHECK (size_bytes IS NULL OR size_bytes > 0),
  created_by     UUID          REFERENCES users(id) ON DELETE SET NULL,
  created_at     TIMESTAMPTZ   NOT NULL DEFAULT now(),
  updated_at     TIMESTAMPTZ   NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS purchase_invoices_date_idx ON purchase_invoices (invoice_date DESC, id DESC);
CREATE INDEX IF NOT EXISTS purchase_invoices_vendor_idx ON purchase_invoices (vendor_id) WHERE vendor_id IS NOT NULL;
CREATE INDEX IF NOT EXISTS purchase_invoices_gstin_idx ON purchase_invoices (vendor_gstin) WHERE vendor_gstin IS NOT NULL;
CREATE UNIQUE INDEX IF NOT EXISTS purchase_invoices_dedupe_uidx
  ON purchase_invoices (COALESCE(vendor_gstin, lower(vendor_name)), lower(invoice_number), invoice_date);
