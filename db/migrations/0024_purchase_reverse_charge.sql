-- Migration 0024: Reverse Charge Mechanism (RCM) flag on vendors and purchase_invoices
ALTER TABLE vendors
  ADD COLUMN IF NOT EXISTS default_reverse_charge BOOLEAN NOT NULL DEFAULT false;

ALTER TABLE purchase_invoices
  ADD COLUMN IF NOT EXISTS reverse_charge BOOLEAN NOT NULL DEFAULT false;
