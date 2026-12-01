"use client";
import { useState } from "react";
import { Controller, useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import Checkbox from "@mui/material/Checkbox";
import FormControlLabel from "@mui/material/FormControlLabel";
import Grid from "@mui/material/Grid";
import MenuItem from "@mui/material/MenuItem";
import TextField from "@mui/material/TextField";
import { FormShell } from "@/components/common/FormShell";
import { ApiError, api } from "@/lib/api-client";
import { plainText } from "@/lib/validation";
import { PURCHASE_CATEGORIES, PURCHASE_CATEGORY_LABEL, SUPPLY_TYPES } from "@/features/purchase-invoices/schema";
import type { VendorOption, VendorRow } from "../service";

const GSTIN_RE = /^[0-9]{2}[A-Z0-9]{13}$/;
const PAN_RE = /^[A-Z]{5}[0-9]{4}[A-Z]$/;

const formSchema = z.object({
  name: plainText("Vendor name", 200),
  gstin: z
    .string()
    .transform((v) => v.trim().toUpperCase())
    .refine((v) => v === "" || GSTIN_RE.test(v), "Enter a valid 15-character GSTIN"),
  pan: z
    .string()
    .transform((v) => v.trim().toUpperCase())
    .refine((v) => v === "" || PAN_RE.test(v), "Enter a valid 10-character PAN"),
  email: z.string().max(200),
  phone: z.string().max(40),
  address: z.string().max(500),
  defaultSupplyType: z.enum(SUPPLY_TYPES),
  defaultCategory: z.enum(PURCHASE_CATEGORIES),
  defaultReverseCharge: z.boolean(),
  notes: z.string().max(2000),
  isActive: z.boolean(),
});

type FormInput = z.input<typeof formSchema>;
type FormOutput = z.output<typeof formSchema>;

interface Props {
  vendor?: VendorRow;
  onClose: () => void;
  onSaved: (created?: VendorOption) => void;
}

export function VendorDialog({ vendor, onClose, onSaved }: Props) {
  const [formError, setFormError] = useState<string | null>(null);
  const {
    register,
    handleSubmit,
    control,
    setError,
    formState: { errors, isSubmitting },
  } = useForm<FormInput, unknown, FormOutput>({
    resolver: zodResolver(formSchema),
    defaultValues: vendor
      ? {
          name: vendor.name,
          gstin: vendor.gstin ?? "",
          pan: vendor.pan ?? "",
          email: vendor.email ?? "",
          phone: vendor.phone ?? "",
          address: vendor.address ?? "",
          defaultSupplyType: vendor.default_supply_type,
          defaultCategory: vendor.default_category,
          defaultReverseCharge: vendor.default_reverse_charge,
          notes: vendor.notes ?? "",
          isActive: vendor.is_active,
        }
      : {
          name: "",
          gstin: "",
          pan: "",
          email: "",
          phone: "",
          address: "",
          defaultSupplyType: "intra",
          defaultCategory: "other",
          defaultReverseCharge: false,
          notes: "",
          isActive: true,
        },
  });

  async function submit(v: FormOutput) {
    setFormError(null);
    const body = {
      ...v,
      gstin: v.gstin || null,
      pan: v.pan || null,
      email: v.email.trim() || null,
      phone: v.phone.trim() || null,
      address: v.address.trim() || null,
      notes: v.notes.trim() || null,
    };
    try {
      if (vendor) {
        await api(`/api/vendors/${vendor.id}`, { method: "PATCH", body });
        onSaved();
      } else {
        const created = await api<VendorOption>("/api/vendors", { method: "POST", body });
        onSaved(created);
      }
    } catch (e) {
      if (e instanceof ApiError && e.details?.issues?.length) {
        for (const issue of e.details.issues) {
          const field = String(issue.path[0] ?? "");
          if (field in formSchema.shape) setError(field as keyof FormInput, { message: issue.message });
        }
        setFormError(e.details.issues.map((i) => i.message).join(" "));
        return;
      }
      setFormError(e instanceof Error ? e.message : "Could not save vendor");
    }
  }

  const f = (name: keyof FormInput) => ({ error: Boolean(errors[name]), helperText: errors[name]?.message });

  return (
    <FormShell
      open
      title={vendor ? "Edit vendor" : "Add vendor"}
      onClose={onClose}
      onSubmit={handleSubmit(submit)}
      maxWidth="sm"
      submitting={isSubmitting}
      submitLabel={vendor ? "Save changes" : "Create vendor"}
      error={formError}
    >
      <Grid container spacing={2}>
        <Grid size={12}>
          <TextField label="Vendor name" required fullWidth autoFocus {...register("name")} {...f("name")} />
        </Grid>
        <Grid size={{ xs: 12, sm: 7 }}>
          <TextField
            label="GSTIN"
            placeholder="27AAAAA0000A1Z5"
            fullWidth
            slotProps={{ htmlInput: { maxLength: 15, style: { textTransform: "uppercase" } } }}
            {...register("gstin")}
            {...f("gstin")}
          />
        </Grid>
        <Grid size={{ xs: 12, sm: 5 }}>
          <TextField
            label="PAN"
            placeholder="Auto from GSTIN"
            fullWidth
            slotProps={{ htmlInput: { maxLength: 10, style: { textTransform: "uppercase" } } }}
            {...register("pan")}
            {...f("pan")}
          />
        </Grid>
        <Grid size={{ xs: 12, sm: 6 }}>
          <Controller
            name="defaultSupplyType"
            control={control}
            render={({ field }) => (
              <TextField select label="Default supply type" fullWidth {...field}>
                <MenuItem value="intra">Intra-state (CGST + SGST)</MenuItem>
                <MenuItem value="inter">Inter-state (IGST)</MenuItem>
              </TextField>
            )}
          />
        </Grid>
        <Grid size={{ xs: 12, sm: 6 }}>
          <Controller
            name="defaultCategory"
            control={control}
            render={({ field }) => (
              <TextField select label="Default category" fullWidth {...field}>
                {PURCHASE_CATEGORIES.map((c) => (
                  <MenuItem key={c} value={c}>
                    {PURCHASE_CATEGORY_LABEL[c]}
                  </MenuItem>
                ))}
              </TextField>
            )}
          />
        </Grid>
        <Grid size={{ xs: 12, sm: 6 }}>
          <TextField label="Email" fullWidth {...register("email")} {...f("email")} />
        </Grid>
        <Grid size={{ xs: 12, sm: 6 }}>
          <TextField label="Phone" fullWidth {...register("phone")} {...f("phone")} />
        </Grid>
        <Grid size={12}>
          <TextField label="Address" fullWidth multiline minRows={2} {...register("address")} {...f("address")} />
        </Grid>
        <Grid size={12}>
          <Controller
            name="defaultReverseCharge"
            control={control}
            render={({ field }) => (
              <FormControlLabel
                control={<Checkbox checked={field.value} onChange={(e) => field.onChange(e.target.checked)} />}
                label="Reverse charge basis (RCM) by default"
              />
            )}
          />
        </Grid>
        <Grid size={12}>
          <TextField label="Notes" fullWidth multiline minRows={2} {...register("notes")} {...f("notes")} />
        </Grid>
        {vendor && (
          <Grid size={12}>
            <Controller
              name="isActive"
              control={control}
              render={({ field }) => (
                <FormControlLabel
                  control={<Checkbox checked={field.value} onChange={(e) => field.onChange(e.target.checked)} />}
                  label="Active vendor"
                />
              )}
            />
          </Grid>
        )}
      </Grid>
    </FormShell>
  );
}
