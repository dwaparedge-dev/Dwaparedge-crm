"use client";
import { useRef, useState } from "react";
import { Controller, useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import Box from "@mui/material/Box";
import Button from "@mui/material/Button";
import Checkbox from "@mui/material/Checkbox";
import FormControlLabel from "@mui/material/FormControlLabel";
import Grid from "@mui/material/Grid";
import MenuItem from "@mui/material/MenuItem";
import Stack from "@mui/material/Stack";
import TextField from "@mui/material/TextField";
import Typography from "@mui/material/Typography";
import UploadIcon from "@mui/icons-material/UploadFileOutlined";
import DeleteOutlineIcon from "@mui/icons-material/DeleteOutlined";
import { FormShell } from "@/components/common/FormShell";
import { LoadingDialog } from "@/components/common/LoadingDialog";
import { useFetch } from "@/components/common/useFetch";
import { ApiError, api } from "@/lib/api-client";
import { todayIST } from "@/lib/dates";
import { formatMoney } from "@/lib/format";
import { plainText } from "@/lib/validation";
import { VendorDialog } from "@/features/vendors/components/VendorDialog";
import type { VendorOption } from "@/features/vendors/service";
import {
  PURCHASE_CATEGORIES,
  PURCHASE_CATEGORY_LABEL,
  PURCHASE_FILE_MAX_BYTES,
  PURCHASE_MIME_BY_EXT,
  SUPPLY_TYPES,
  purchaseFileExtension,
} from "../schema";
import type { PurchaseInvoiceRow } from "../service";

const GSTIN_RE = /^[0-9]{2}[A-Z0-9]{13}$/;
const ADD_VENDOR = "__add_vendor__";

const formSchema = z
  .object({
    vendorId: z.string(),
    vendorName: plainText("Vendor", 200),
    vendorGstin: z
      .string()
      .transform((v) => v.trim().toUpperCase())
      .refine((v) => v === "" || GSTIN_RE.test(v), "Enter a valid 15-character GSTIN"),
    invoiceNumber: plainText("Invoice number", 80),
    invoiceDate: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, "Use a valid date"),
    category: z.enum(PURCHASE_CATEGORIES),
    supplyType: z.enum(SUPPLY_TYPES),
    subtotal: z.coerce.number().finite().min(0, "Cannot be negative"),
    cgstAmount: z.coerce.number().finite().min(0, "Cannot be negative"),
    sgstAmount: z.coerce.number().finite().min(0, "Cannot be negative"),
    igstAmount: z.coerce.number().finite().min(0, "Cannot be negative"),
    itcEligible: z.boolean(),
    reverseCharge: z.boolean(),
    notes: z.string().max(2000, "Notes can be at most 2000 characters"),
  })
  .superRefine((v, ctx) => {
    if (!v.vendorId && !v.vendorName.trim()) {
      ctx.addIssue({ code: "custom", path: ["vendorId"], message: "Choose a vendor" });
    }
    if (v.supplyType === "intra" && v.igstAmount > 0) {
      ctx.addIssue({ code: "custom", path: ["igstAmount"], message: "Intra-state supply cannot have IGST" });
    }
    if (v.supplyType === "inter" && (v.cgstAmount > 0 || v.sgstAmount > 0)) {
      ctx.addIssue({ code: "custom", path: ["cgstAmount"], message: "Inter-state supply uses IGST, not CGST/SGST" });
    }
  });

type FormInput = z.input<typeof formSchema>;
type FormOutput = z.output<typeof formSchema>;

interface Props {
  invoice?: PurchaseInvoiceRow;
  onClose: () => void;
  onSaved: () => void;
}

export function PurchaseInvoiceDialog({ invoice, onClose, onSaved }: Props) {
  const vendors = useFetch<{ items: VendorOption[] }>("/api/vendors/options");
  if (!vendors.data || vendors.error) {
    return <LoadingDialog error={vendors.error} onRetry={vendors.reload} onClose={onClose} />;
  }
  return <PurchaseInvoiceForm invoice={invoice} vendors={vendors.data.items} onClose={onClose} onSaved={onSaved} />;
}

function PurchaseInvoiceForm({
  invoice,
  vendors: loadedVendors,
  onClose,
  onSaved,
}: Props & { vendors: VendorOption[] }) {
  const [formError, setFormError] = useState<string | null>(null);
  const [addedVendors, setAddedVendors] = useState<VendorOption[]>([]);
  const [addingVendor, setAddingVendor] = useState(false);
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [removeExistingFile, setRemoveExistingFile] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const vendors = [...loadedVendors, ...addedVendors];

  const {
    register,
    handleSubmit,
    control,
    watch,
    setValue,
    setError,
    formState: { errors, isSubmitting },
  } = useForm<FormInput, unknown, FormOutput>({
    resolver: zodResolver(formSchema),
    defaultValues: invoice
      ? {
          vendorId: invoice.vendor_id ?? "",
          vendorName: invoice.vendor_name,
          vendorGstin: invoice.vendor_gstin ?? "",
          invoiceNumber: invoice.invoice_number,
          invoiceDate: invoice.invoice_date,
          category: invoice.category,
          supplyType: invoice.supply_type,
          subtotal: Number(invoice.subtotal),
          cgstAmount: Number(invoice.cgst_amount),
          sgstAmount: Number(invoice.sgst_amount),
          igstAmount: Number(invoice.igst_amount),
          itcEligible: invoice.itc_eligible,
          reverseCharge: invoice.reverse_charge,
          notes: invoice.notes ?? "",
        }
      : {
          vendorId: "",
          vendorName: "",
          vendorGstin: "",
          invoiceNumber: "",
          invoiceDate: todayIST(),
          category: "other",
          supplyType: "intra",
          subtotal: 0,
          cgstAmount: 0,
          sgstAmount: 0,
          igstAmount: 0,
          itcEligible: true,
          reverseCharge: false,
          notes: "",
        },
  });

  const selectedVendorId = watch("vendorId");
  const selectedVendor = vendors.find((v) => v.id === selectedVendorId);
  const supplyType = watch("supplyType");
  const subtotal = Number(watch("subtotal") || 0);
  const cgst = supplyType === "intra" ? Number(watch("cgstAmount") || 0) : 0;
  const sgst = supplyType === "intra" ? Number(watch("sgstAmount") || 0) : 0;
  const igst = supplyType === "inter" ? Number(watch("igstAmount") || 0) : 0;
  const taxTotal = Math.round((cgst + sgst + igst) * 100) / 100;
  const grandTotal = Math.round((subtotal + taxTotal) * 100) / 100;

  function applyVendor(v: VendorOption) {
    setValue("vendorId", v.id, { shouldValidate: true });
    setValue("vendorName", v.name, { shouldValidate: true });
    setValue("vendorGstin", v.gstin ?? "", { shouldValidate: true });
    setValue("supplyType", v.default_supply_type);
    setValue("category", v.default_category);
    setValue("reverseCharge", v.default_reverse_charge);
    if (v.default_supply_type === "inter") {
      setValue("cgstAmount", 0);
      setValue("sgstAmount", 0);
    } else {
      setValue("igstAmount", 0);
    }
  }

  function onPickFile(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    e.target.value = "";
    if (!file) return;
    const ext = purchaseFileExtension(file.name);
    if (!(ext in PURCHASE_MIME_BY_EXT)) {
      setFormError("Upload a PDF or image (PNG, JPG, WEBP)");
      return;
    }
    if (file.size === 0 || file.size > PURCHASE_FILE_MAX_BYTES) {
      setFormError("File must be non-empty and 4 MB or smaller");
      return;
    }
    setFormError(null);
    setSelectedFile(file);
    setRemoveExistingFile(false);
  }

  async function submit(v: FormOutput) {
    setFormError(null);
    try {
      let filePayload: {
        storageKey?: string | null;
        fileName?: string | null;
        mimeType?: string | null;
        sizeBytes?: number | null;
      } = {};

      if (selectedFile) {
        const fd = new FormData();
        fd.append("file", selectedFile);
        filePayload = await api<{ storageKey: string; fileName: string; mimeType: string; sizeBytes: number }>(
          "/api/purchase-invoices/upload",
          { method: "POST", body: fd },
        );
      } else if (removeExistingFile) {
        filePayload = {
          storageKey: null,
          fileName: null,
          mimeType: null,
          sizeBytes: null,
        };
      }

      const body = {
        ...v,
        vendorId: v.vendorId || null,
        vendorGstin: v.vendorGstin || null,
        cgstAmount: v.supplyType === "inter" ? 0 : v.cgstAmount,
        sgstAmount: v.supplyType === "inter" ? 0 : v.sgstAmount,
        igstAmount: v.supplyType === "intra" ? 0 : v.igstAmount,
        notes: v.notes.trim() || null,
        ...filePayload,
      };

      if (invoice) {
        await api(`/api/purchase-invoices/${invoice.id}`, { method: "PATCH", body });
      } else {
        await api("/api/purchase-invoices", { method: "POST", body });
      }
      onSaved();
    } catch (e) {
      if (e instanceof ApiError && e.details?.issues?.length) {
        for (const issue of e.details.issues) {
          const field = String(issue.path[0] ?? "");
          if (field in formSchema.shape) {
            setError(field as keyof FormInput, { message: issue.message });
          }
        }
        setFormError(e.details.issues.map((i) => i.message).join(" "));
        return;
      }
      setFormError(e instanceof Error ? e.message : "Could not save purchase invoice");
    }
  }

  const f = (name: keyof FormInput) => ({ error: Boolean(errors[name]), helperText: errors[name]?.message });
  const existingFileName = !removeExistingFile ? invoice?.file_name : null;

  return (
    <>
      <FormShell
        open
        title={invoice ? "Edit purchase invoice" : "Add purchase invoice"}
        onClose={onClose}
        onSubmit={handleSubmit(submit)}
        maxWidth="sm"
        submitting={isSubmitting}
        submitLabel={invoice ? "Save changes" : "Save purchase invoice"}
        error={formError}
      >
        <Grid container spacing={2}>
          <Grid size={12}>
            <Controller
              name="vendorId"
              control={control}
              render={({ field }) => (
                <TextField
                  select
                  label="Vendor"
                  required
                  fullWidth
                  {...field}
                  error={Boolean(errors.vendorId || errors.vendorName)}
                  helperText={
                    errors.vendorId?.message ??
                    errors.vendorName?.message ??
                    (selectedVendor
                      ? `${selectedVendor.gstin ?? "Unregistered"} · ${selectedVendor.default_supply_type === "inter" ? "Inter-state (IGST)" : "Intra-state (CGST + SGST)"}`
                      : "Pick a saved vendor or add a new one")
                  }
                  onChange={(e) => {
                    const val = e.target.value;
                    if (val === ADD_VENDOR) {
                      setAddingVendor(true);
                      return;
                    }
                    const found = vendors.find((x) => x.id === val);
                    if (found) applyVendor(found);
                    else field.onChange(val);
                  }}
                >
                  {vendors.map((v) => (
                    <MenuItem key={v.id} value={v.id}>
                      {v.name} {v.gstin ? `(${v.gstin})` : "(Unregistered)"}
                    </MenuItem>
                  ))}
                  <MenuItem value={ADD_VENDOR} sx={{ fontWeight: 600, color: "primary.main" }}>
                    + Add new vendor…
                  </MenuItem>
                </TextField>
              )}
            />
          </Grid>

          <Grid size={{ xs: 12, sm: 6 }}>
            <TextField label="Invoice number" required fullWidth {...register("invoiceNumber")} {...f("invoiceNumber")} />
          </Grid>
          <Grid size={{ xs: 12, sm: 6 }}>
            <TextField
              label="Invoice date"
              type="date"
              required
              fullWidth
              slotProps={{ inputLabel: { shrink: true } }}
              {...register("invoiceDate")}
              {...f("invoiceDate")}
            />
          </Grid>

          <Grid size={{ xs: 12, sm: 6 }}>
            <Controller
              name="category"
              control={control}
              render={({ field }) => (
                <TextField select label="Category" fullWidth {...field}>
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
            <Controller
              name="supplyType"
              control={control}
              render={({ field }) => (
                <TextField
                  select
                  label="Supply type"
                  fullWidth
                  {...field}
                  onChange={(e) => {
                    const val = e.target.value as "intra" | "inter";
                    field.onChange(val);
                    if (val === "inter") {
                      setValue("cgstAmount", 0);
                      setValue("sgstAmount", 0);
                    } else {
                      setValue("igstAmount", 0);
                    }
                  }}
                >
                  <MenuItem value="intra">Intra-state (CGST + SGST)</MenuItem>
                  <MenuItem value="inter">Inter-state (IGST)</MenuItem>
                </TextField>
              )}
            />
          </Grid>

          <Grid size={{ xs: 12, sm: 4 }}>
            <TextField
              label="Taxable value"
              type="number"
              required
              fullWidth
              slotProps={{ htmlInput: { min: 0, step: "0.01" } }}
              {...register("subtotal", { valueAsNumber: true })}
              {...f("subtotal")}
            />
          </Grid>

          {supplyType === "intra" ? (
            <>
              <Grid size={{ xs: 6, sm: 4 }}>
                <TextField
                  label="CGST"
                  type="number"
                  fullWidth
                  slotProps={{ htmlInput: { min: 0, step: "0.01" } }}
                  {...register("cgstAmount", { valueAsNumber: true })}
                  {...f("cgstAmount")}
                />
              </Grid>
              <Grid size={{ xs: 6, sm: 4 }}>
                <TextField
                  label="SGST"
                  type="number"
                  fullWidth
                  slotProps={{ htmlInput: { min: 0, step: "0.01" } }}
                  {...register("sgstAmount", { valueAsNumber: true })}
                  {...f("sgstAmount")}
                />
              </Grid>
            </>
          ) : (
            <Grid size={{ xs: 12, sm: 8 }}>
              <TextField
                label="IGST"
                type="number"
                fullWidth
                slotProps={{ htmlInput: { min: 0, step: "0.01" } }}
                {...register("igstAmount", { valueAsNumber: true })}
                {...f("igstAmount")}
              />
            </Grid>
          )}

          <Grid size={12}>
            <Box sx={{ display: "flex", justifyContent: "space-between", alignItems: "center", px: 1.5, py: 1, bgcolor: "action.hover", borderRadius: 1.5 }}>
              <Typography variant="body2" color="text.secondary">
                Total Tax: <strong>{formatMoney(taxTotal.toFixed(2))}</strong>
              </Typography>
              <Typography variant="subtitle2">
                Total Amount: <strong>{formatMoney(grandTotal.toFixed(2))}</strong>
              </Typography>
            </Box>
          </Grid>

          <Grid size={12}>
            <Controller
              name="itcEligible"
              control={control}
              render={({ field }) => (
                <FormControlLabel
                  control={<Checkbox checked={field.value} onChange={(e) => field.onChange(e.target.checked)} />}
                  label="Eligible for GST Input Tax Credit (ITC)"
                />
              )}
            />
            <Controller
              name="reverseCharge"
              control={control}
              render={({ field }) => (
                <FormControlLabel
                  control={<Checkbox checked={field.value} onChange={(e) => field.onChange(e.target.checked)} />}
                  label="Reverse charge basis (RCM)"
                />
              )}
            />
          </Grid>

          <Grid size={12}>
            <input ref={fileInputRef} type="file" accept=".pdf,.png,.jpg,.jpeg,.webp" hidden onChange={onPickFile} />
            <Stack direction="row" spacing={1} useFlexGap sx={{ alignItems: "center", flexWrap: "wrap" }}>
              <Button variant="outlined" size="small" startIcon={<UploadIcon />} onClick={() => fileInputRef.current?.click()}>
                {selectedFile || existingFileName ? "Replace invoice PDF / image" : "Attach invoice PDF / image"}
              </Button>
              {(selectedFile || existingFileName) && (
                <>
                  <Typography variant="body2" color="text.secondary" sx={{ maxWidth: 260, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>
                    {selectedFile ? selectedFile.name : existingFileName}
                  </Typography>
                  <Button
                    size="small"
                    color="error"
                    startIcon={<DeleteOutlineIcon />}
                    onClick={() => {
                      setSelectedFile(null);
                      setRemoveExistingFile(true);
                    }}
                  >
                    Remove
                  </Button>
                </>
              )}
            </Stack>
            <Typography variant="caption" color="text.secondary" sx={{ display: "block", mt: 0.5 }}>
              PDF, PNG, JPG or WEBP up to 4 MB (stored in private Supabase Storage).
            </Typography>
          </Grid>

          <Grid size={12}>
            <TextField label="Notes" fullWidth multiline minRows={2} {...register("notes")} {...f("notes")} />
          </Grid>
        </Grid>
      </FormShell>

      {addingVendor && (
        <VendorDialog
          onClose={() => setAddingVendor(false)}
          onSaved={(created) => {
            setAddingVendor(false);
            if (created) {
              setAddedVendors((list) => [...list, created]);
              applyVendor(created);
            }
          }}
        />
      )}
    </>
  );
}
