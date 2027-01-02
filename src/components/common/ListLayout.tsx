"use client";
import { createContext, useMemo, useState } from "react";
import Box from "@mui/material/Box";
import Card from "@mui/material/Card";
import FilterToolbar from "@/components/shared/FilterToolbar";
import StandardSearchInput from "@/components/shared/StandardSearchInput";
import TableToolbar from "@/components/shared/TableToolbar";

/** Lets the table (a child) hand its "customise columns" menu to the toolbar button above it. */
export const ColumnsContext = createContext<{ register: (open: ((anchor: HTMLElement) => void) | null) => void } | null>(null);

interface Props {
  search: { value: string; onChange: (v: string) => void; placeholder: string; label: string };
  filters?: React.ReactNode;
  tabs?: React.ReactNode;
  actions?: React.ReactNode;
  onRefresh?: () => void;
  refreshing?: boolean;
  notice?: React.ReactNode;
  compact?: boolean;
  children: React.ReactNode;
}

const cardSx = {
  borderRadius: "14px",
  overflow: "hidden",
  border: "1px solid var(--fo-card-border)",
  boxShadow: "var(--fo-card-shadow)",
  bgcolor: "var(--mui-palette-background-paper)",
} as const;

/** Standard list page body: FilterToolbar (filters + search) above a table card (TableToolbar + grid). */
export function ListLayout({ search, filters, tabs, actions, onRefresh, refreshing, notice, compact, children }: Props) {
  const [openColumns, setOpenColumns] = useState<((anchor: HTMLElement) => void) | null>(null);
  const ctx = useMemo(() => ({ register: (fn: ((anchor: HTMLElement) => void) | null) => setOpenColumns(() => fn) }), []);
  const searchBox = (
    <StandardSearchInput
      value={search.value}
      onChange={search.onChange}
      placeholder={search.placeholder}
      minWidth={{ xs: "100%", sm: 240, md: compact ? 220 : 320 }}
    />
  );
  return (
    <>
      {!compact && <FilterToolbar leftFilters={filters} search={searchBox} sx={{ mb: 3 }} />}
      <Card sx={cardSx}>
        <TableToolbar
          leftContent={tabs}
          rightContent={
            <>
              {compact && filters}
              {compact && <Box sx={{ flex: { xs: "1 1 100%", sm: "0 1 auto" }, minWidth: 0 }}>{searchBox}</Box>}
              {actions}
            </>
          }
          onRefresh={onRefresh}
          isRefreshing={refreshing}
          onCustomizeColumns={() => {
            const el = document.activeElement;
            if (el instanceof HTMLElement) openColumns?.(el);
          }}
        />
        {notice}
        <ColumnsContext.Provider value={ctx}>{children}</ColumnsContext.Provider>
      </Card>
    </>
  );
}
