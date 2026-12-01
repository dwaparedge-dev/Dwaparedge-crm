"use client";
import { useState } from "react";
import Box from "@mui/material/Box";
import Button from "@mui/material/Button";
import Chip from "@mui/material/Chip";
import IconButton from "@mui/material/IconButton";
import Tooltip from "@mui/material/Tooltip";
import Typography from "@mui/material/Typography";
import AddIcon from "@mui/icons-material/Add";
import DeleteOutlineIcon from "@mui/icons-material/DeleteOutlined";
import EditOutlinedIcon from "@mui/icons-material/EditOutlined";
import type { GridColDef } from "@mui/x-data-grid";
import { ConfirmDialog } from "@/components/common/ConfirmDialog";
import { DataTable } from "@/components/common/DataTable";
import { ListLayout } from "@/components/common/ListLayout";
import { useNotify } from "@/components/common/Notify";
import { PageHeader } from "@/components/common/PageHeader";
import { ErrorState } from "@/components/common/states";
import { useFetch } from "@/components/common/useFetch";
import { api } from "@/lib/api-client";
import { PURCHASE_CATEGORY_LABEL } from "@/features/purchase-invoices/schema";
import type { VendorRow } from "../service";
import { VendorDialog } from "./VendorDialog";

interface ListResponse {
  items: VendorRow[];
  total: number;
  page: number;
  pageSize: number;
}

export function VendorsList() {
  const notify = useNotify();
  const [search, setSearch] = useState("");
  const [page, setPage] = useState(0);
  const [pageSize, setPageSize] = useState(25);
  const [adding, setAdding] = useState(false);
  const [editing, setEditing] = useState<VendorRow | null>(null);
  const [deleting, setDeleting] = useState<VendorRow | null>(null);
  const [deleteBusy, setDeleteBusy] = useState(false);

  const qs = new URLSearchParams({
    page: String(page + 1),
    pageSize: String(pageSize),
    ...(search.trim() ? { search: search.trim() } : {}),
  }).toString();

  const { data, error, loading, reload } = useFetch<ListResponse>(`/api/vendors?${qs}`);

  async function confirmDelete() {
    if (!deleting) return;
    setDeleteBusy(true);
    try {
      await api(`/api/vendors/${deleting.id}`, { method: "DELETE" });
      notify.success("Vendor deleted");
      setDeleting(null);
      reload();
    } catch (e) {
      notify.error(e instanceof Error ? e.message : "Could not delete vendor");
    } finally {
      setDeleteBusy(false);
    }
  }

  const columns: GridColDef<VendorRow>[] = [
    {
      field: "name",
      headerName: "Vendor",
      flex: 1,
      minWidth: 220,
      renderCell: ({ row }) => (
        <Box sx={{ py: 0.5 }}>
          <Typography variant="body2" noWrap sx={{ fontWeight: 600 }}>
            {row.name}
          </Typography>
          <Typography variant="caption" color="text.secondary" noWrap>
            {row.email || row.phone || "No contact details"}
          </Typography>
        </Box>
      ),
    },
    {
      field: "gstin",
      headerName: "GSTIN / PAN",
      width: 190,
      renderCell: ({ row }) => (
        <Box sx={{ py: 0.5 }}>
          <Typography variant="body2">{row.gstin ?? "Unregistered"}</Typography>
          {row.pan && (
            <Typography variant="caption" color="text.secondary">
              PAN: {row.pan}
            </Typography>
          )}
        </Box>
      ),
    },
    {
      field: "default_supply_type",
      headerName: "Default GST",
      width: 150,
      valueFormatter: (v) => (v === "inter" ? "Inter-state (IGST)" : "Intra-state (C+S)"),
    },
    {
      field: "default_category",
      headerName: "Category",
      width: 160,
      valueFormatter: (v) => PURCHASE_CATEGORY_LABEL[v as keyof typeof PURCHASE_CATEGORY_LABEL] ?? String(v ?? ""),
    },
    { field: "invoice_count", headerName: "Bills", width: 85, align: "right", headerAlign: "right" },
    {
      field: "is_active",
      headerName: "Status",
      width: 100,
      renderCell: ({ value }) => (
        <Chip size="small" label={value ? "Active" : "Inactive"} color={value ? "success" : "default"} variant="outlined" />
      ),
    },
    {
      field: "actions",
      headerName: "",
      width: 100,
      sortable: false,
      filterable: false,
      renderCell: ({ row }) => (
        <Box sx={{ display: "flex", alignItems: "center", gap: 0.25 }}>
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
        title="Vendors"
        subtitle="Save vendor GSTIN and default GST settings once, then just pick the vendor on purchase invoices."
        actions={
          <Button variant="contained" startIcon={<AddIcon />} onClick={() => setAdding(true)}>
            Add vendor
          </Button>
        }
      />

      <ListLayout
        search={{
          value: search,
          onChange: (v) => {
            setSearch(v);
            setPage(0);
          },
          placeholder: "Search vendor name, GSTIN or PAN",
          label: "Search vendors",
        }}
        onRefresh={reload}
        refreshing={loading}
      >
        {error ? (
          <ErrorState message={error} onRetry={reload} />
        ) : (
          <DataTable
            label="Vendors"
            rows={data?.items ?? []}
            columns={columns}
            total={data?.total ?? 0}
            loading={loading}
            page={page}
            pageSize={pageSize}
            onPageChange={(p, s) => {
              setPage(p);
              setPageSize(s);
            }}
            emptyTitle="No vendors yet"
            emptyHint="Add a vendor once with their GSTIN so you only have to select them when recording purchase invoices."
          />
        )}
      </ListLayout>

      {adding && (
        <VendorDialog
          onClose={() => setAdding(false)}
          onSaved={() => {
            setAdding(false);
            notify.success("Vendor added");
            reload();
          }}
        />
      )}

      {editing && (
        <VendorDialog
          vendor={editing}
          onClose={() => setEditing(null)}
          onSaved={() => {
            setEditing(null);
            notify.success("Vendor updated");
            reload();
          }}
        />
      )}

      {deleting && (
        <ConfirmDialog
          open
          title="Delete vendor?"
          message={`Delete "${deleting.name}"? Vendors with existing purchase invoices should be marked inactive instead.`}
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
