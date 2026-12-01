-- Migration 0022: Vendors master table and link from purchase_invoices
CREATE TABLE IF NOT EXISTS vendors (
  id                  UUID        PRIMARY KEY DEFAULT gen_random_uuid(),
  name                TEXT        NOT NULL CHECK (char_length(name) BETWEEN 1 AND 200),
  gstin               TEXT        CHECK (gstin ~ '^[0-9]{2}[A-Z]{5}[0-9]{4}[A-Z][1-9A-Z]Z[0-9A-Z]$'),
  pan                 TEXT        CHECK (pan ~ '^[A-Z]{5}[0-9]{4}[A-Z]$'),
  email               TEXT        CHECK (char_length(email) <= 200),
  phone               TEXT        CHECK (char_length(phone) <= 40),
  address             TEXT        CHECK (char_length(address) <= 500),
  default_supply_type TEXT        NOT NULL DEFAULT 'intra' CHECK (default_supply_type IN ('intra','inter')),
  default_category    TEXT        NOT NULL DEFAULT 'other' CHECK (default_category IN ('software','office','professional','hardware','travel','marketing','utilities','other')),
  notes               TEXT        CHECK (char_length(notes) <= 2000),
  is_active           BOOLEAN     NOT NULL DEFAULT true,
  created_by          UUID        REFERENCES users(id) ON DELETE SET NULL,
  created_at          TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at          TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE UNIQUE INDEX IF NOT EXISTS vendors_gstin_uidx ON vendors (gstin) WHERE gstin IS NOT NULL;
CREATE INDEX IF NOT EXISTS vendors_active_name_idx ON vendors (is_active, lower(name));

ALTER TABLE purchase_invoices
  ADD COLUMN IF NOT EXISTS vendor_id UUID REFERENCES vendors(id) ON DELETE RESTRICT;

CREATE INDEX IF NOT EXISTS purchase_invoices_vendor_idx
  ON purchase_invoices (vendor_id)
  WHERE vendor_id IS NOT NULL;
