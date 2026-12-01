"use client";
import { useState } from "react";
import Box from "@mui/material/Box";
import Button from "@mui/material/Button";
import Chip from "@mui/material/Chip";
import IconButton from "@mui/material/IconButton";
import MenuItem from "@mui/material/MenuItem";
import TextField from "@mui/material/TextField";
import Tooltip from "@mui/material/Tooltip";
import Typography from "@mui/material/Typography";
import AddIcon from "@mui/icons-material/Add";
import DeleteOutlineIcon from "@mui/icons-material/DeleteOutlined";
import DownloadIcon from "@mui/icons-material/DownloadOutlined";
import EditOutlinedIcon from "@mui/icons-material/EditOutlined";
import OpenInNewIcon from "@mui/icons-material/OpenInNew";
import ReceiptLongIcon from "@mui/icons-material/ReceiptLongOutlined";
import AccountBalanceIcon from "@mui/icons-material/AccountBalanceOutlined";
import CurrencyRupeeIcon from "@mui/icons-material/CurrencyRupeeOutlined";
import VerifiedIcon from "@mui/icons-material/VerifiedOutlined";
import type { GridColDef } from "@mui/x-data-grid";
import { ConfirmDialog } from "@/components/common/ConfirmDialog";
import { DataTable } from "@/components/common/DataTable";
import { ListLayout } from "@/components/common/ListLayout";
import { useNotify } from "@/components/common/Notify";
import { PageHeader } from "@/components/common/PageHeader";
import { StatCards } from "@/components/common/StatCards";
import { ErrorState } from "@/components/common/states";
import { useFetch } from "@/components/common/useFetch";
import { api } from "@/lib/api-client";
import { RANGE_PRESETS, presetRange, type RangePreset } from "@/lib/dates";
import { formatMoney } from "@/lib/format";
import { PURCHASE_CATEGORY_LABEL } from "../schema";
import type { PurchaseInvoiceRow, PurchaseInvoiceSummary } from "../service";
import { PurchaseInvoiceDialog } from "./PurchaseInvoiceDialog";

interface ListResponse {
  items: PurchaseInvoiceRow[];
  total: number;
  page: number;
  pageSize: number;
  summary: PurchaseInvoiceSummary;
}

export function PurchaseInvoicesList() {
  const notify = useNotify();
  const [preset, setPreset] = useState<RangePreset | "all">("this_fy");
  const [from, setFrom] = useState(() => presetRange("this_fy")[0]);
  const [to, setTo] = useState(() => presetRange("this_fy")[1]);
  const [search, setSearch] = useState("");
  const [page, setPage] = useState(0);
  const [pageSize, setPageSize] = useState(25);
  const [adding, setAdding] = useState(false);
  const [editing, setEditing] = useState<PurchaseInvoiceRow | null>(null);
  const [deleting, setDeleting] = useState<PurchaseInvoiceRow | null>(null);
  const [deleteBusy, setDeleteBusy] = useState(false);

  const qs = new URLSearchParams({
    page: String(page + 1),
    pageSize: String(pageSize),
    ...(from ? { from } : {}),
    ...(to ? { to } : {}),
    ...(search.trim() ? { search: search.trim() } : {}),
  }).toString();

  const { data, error, loading, reload } = useFetch<ListResponse>(`/api/purchase-invoices?${qs}`);

  function applyPreset(next: RangePreset | "all") {
    setPreset(next);
    setPage(0);
    if (next === "all") {
      setFrom("");
      setTo("");
    } else {
      const [f, t] = presetRange(next);
      setFrom(f);
      setTo(t);
    }
  }

  function openFile(row: PurchaseInvoiceRow, download = false) {
    window.open(`/api/purchase-invoices/${row.id}/file${download ? "?download=1" : ""}`, "_blank", "noopener,noreferrer");
  }

  async function confirmDelete() {
    if (!deleting) return;
    setDeleteBusy(true);
    try {
      await api(`/api/purchase-invoices/${deleting.id}`, { method: "DELETE" });
      notify.success("Purchase invoice deleted");
      setDeleting(null);
      reload();
    } catch (e) {
      notify.error(e instanceof Error ? e.message : "Could not delete purchase invoice");
    } finally {
      setDeleteBusy(false);
    }
  }

  const exportUrl = `/api/purchase-invoices/export?${new URLSearchParams({
    ...(from ? { from } : {}),
    ...(to ? { to } : {}),
    ...(search.trim() ? { search: search.trim() } : {}),
  }).toString()}`;

  const summary = data?.summary;

  const columns: GridColDef<PurchaseInvoiceRow>[] = [
    { field: "invoice_date", headerName: "Date", width: 115 },
    { field: "invoice_number", headerName: "Invoice #", width: 140 },
    {
      field: "vendor_name",
      headerName: "Vendor",
      flex: 1,
      minWidth: 200,
      renderCell: ({ row }) => (
        <Box sx={{ py: 0.5 }}>
          <Typography variant="body2" noWrap sx={{ fontWeight: 600 }}>
            {row.vendor_name}
          </Typography>
          <Typography variant="caption" color="text.secondary" noWrap>
            {row.vendor_gstin ?? "Unregistered"} · {PURCHASE_CATEGORY_LABEL[row.category]}
          </Typography>
        </Box>
      ),
    },
    {
      field: "subtotal",
      headerName: "Taxable",
      width: 120,
      align: "right",
      headerAlign: "right",
      valueFormatter: (v) => formatMoney(String(v ?? "0")),
    },
    {
      field: "tax_total",
      headerName: "GST",
      width: 175,
      renderCell: ({ row }) => (
        <Box sx={{ py: 0.5 }}>
          <Typography variant="body2" sx={{ fontWeight: 600 }}>
            {formatMoney(row.tax_total)}
          </Typography>
          <Typography variant="caption" color="text.secondary" noWrap>
            {row.supply_type === "inter"
              ? `IGST ${formatMoney(row.igst_amount)}`
              : `C ${formatMoney(row.cgst_amount)} + S ${formatMoney(row.sgst_amount)}`}
          </Typography>
        </Box>
      ),
    },
    {
      field: "total",
      headerName: "Total",
      width: 125,
      align: "right",
      headerAlign: "right",
      valueFormatter: (v) => formatMoney(String(v ?? "0")),
    },
    {
      field: "itc_eligible",
      headerName: "GST / ITC",
      width: 120,
      renderCell: ({ row }) => (
        <Box sx={{ display: "flex", gap: 0.5, alignItems: "center" }}>
          <Chip size="small" label={row.itc_eligible ? "ITC" : "No ITC"} color={row.itc_eligible ? "success" : "default"} variant="outlined" />
          {row.reverse_charge && <Chip size="small" label="RCM" color="warning" variant="outlined" />}
        </Box>
      ),
    },
    {
      field: "actions",
      headerName: "",
      width: 150,
      sortable: false,
      filterable: false,
      renderCell: ({ row }) => (
        <Box sx={{ display: "flex", alignItems: "center", gap: 0.25 }}>
          {row.storage_key && (
            <>
              <Tooltip title="View file">
                <IconButton size="small" onClick={() => openFile(row, false)} aria-label="View file">
                  <OpenInNewIcon fontSize="small" />
                </IconButton>
              </Tooltip>
              <Tooltip title="Download file">
                <IconButton size="small" onClick={() => openFile(row, true)} aria-label="Download file">
                  <DownloadIcon fontSize="small" />
                </IconButton>
              </Tooltip>
            </>
          )}
          <Tooltip title="Edit">
            <IconButton size="small" onClick={() => setEditing(row)} aria-label="Edit">
              <EditOutlinedIcon fontSize="small" />
            </IconButton>
          </Tooltip>
          <Tooltip title="Delete">
            <IconButton size="small" color="error" onClick={() => setDeleting(row)} aria-label="Delete">
              <DeleteOutlineIcon fontSize="small" />
            </IconButton>
          </Tooltip>
        </Box>
      ),
    },
  ];

  return (
    <>
      <PageHeader
        title="Purchase Invoices"
        subtitle="Store vendor bills and GST Input Tax Credit (ITC) records for easy GST filing."
        actions={
          <>
            <Button variant="outlined" startIcon={<DownloadIcon />} component="a" href={exportUrl}>
              Export CSV
            </Button>
            <Button variant="contained" startIcon={<AddIcon />} onClick={() => setAdding(true)}>
              Add purchase invoice
            </Button>
          </>
        }
      />

      {summary && (
        <StatCards
          loading={loading}
          stats={[
            { label: "Bills", value: String(summary.count), icon: <ReceiptLongIcon /> },
            { label: "Taxable value", value: formatMoney(summary.subtotal.toFixed(2)), icon: <CurrencyRupeeIcon /> },
            { label: "Total GST", value: formatMoney(summary.taxTotal.toFixed(2)), icon: <AccountBalanceIcon /> },
            { label: "Eligible ITC", value: formatMoney(summary.itcEligibleTax.toFixed(2)), icon: <VerifiedIcon /> },
          ]}
        />
      )}

      <ListLayout
        search={{
          value: search,
          onChange: (v) => {
            setSearch(v);
            setPage(0);
          },
          placeholder: "Search vendor, GSTIN or invoice #",
          label: "Search purchase invoices",
        }}
        onRefresh={reload}
        refreshing={loading}
        filters={
          <Box sx={{ display: "flex", gap: 1.5, flexWrap: "wrap", alignItems: "center" }}>
            <TextField
              select
              size="small"
              label="Period"
              value={preset}
              onChange={(e) => applyPreset(e.target.value as RangePreset | "all")}
              sx={{ minWidth: 160 }}
            >
              <MenuItem value="all">All dates</MenuItem>
              {RANGE_PRESETS.map((p) => (
                <MenuItem key={p.value} value={p.value}>
                  {p.label}
                </MenuItem>
              ))}
            </TextField>
            <TextField
              size="small"
              type="date"
              label="From"
              value={from}
              onChange={(e) => {
                setPreset("all");
                setFrom(e.target.value);
                setPage(0);
              }}
              slotProps={{ inputLabel: { shrink: true } }}
            />
            <TextField
              size="small"
              type="date"
              label="To"
              value={to}
              onChange={(e) => {
                setPreset("all");
                setTo(e.target.value);
                setPage(0);
              }}
              slotProps={{ inputLabel: { shrink: true } }}
            />
          </Box>
        }
      >
        {error ? (
          <ErrorState message={error} onRetry={reload} />
        ) : (
          <DataTable
            label="Purchase invoices"
            rows={data?.items ?? []}
            columns={columns}
            total={data?.total ?? 0}
            loading={loading}
            page={page}
            pageSize={pageSize}
            onPageChange={(nextPage, nextPageSize) => {
              setPage(nextPage);
              setPageSize(nextPageSize);
            }}
            emptyTitle="No purchase invoices yet"
            emptyHint="Add your vendor bills and GST invoices here so they are ready for monthly GST filing."
          />
        )}
      </ListLayout>

      {adding && (
        <PurchaseInvoiceDialog
          onClose={() => setAdding(false)}
          onSaved={() => {
            setAdding(false);
            notify.success("Purchase invoice saved");
            reload();
          }}
        />
      )}

      {editing && (
        <PurchaseInvoiceDialog
          invoice={editing}
          onClose={() => setEditing(null)}
          onSaved={() => {
            setEditing(null);
            notify.success("Purchase invoice updated");
            reload();
          }}
        />
      )}

      {deleting && (
        <ConfirmDialog
          open
          title="Delete purchase invoice?"
          message={`Delete ${deleting.invoice_number} from ${deleting.vendor_name}? Any attached file will also be removed from storage.`}
          confirmLabel="Delete"
          destructive
          busy={deleteBusy}
          onClose={() => setDeleting(null)}
          onConfirm={() => void confirmDelete()}
        />
      )}
    </>
  );
}
