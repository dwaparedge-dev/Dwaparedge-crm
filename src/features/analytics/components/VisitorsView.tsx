"use client";
import { useState } from "react";
import Link from "next/link";
import { format } from "date-fns";
import Box from "@mui/material/Box";
import Grid from "@mui/material/Grid";
import Typography from "@mui/material/Typography";
import type { GridColDef } from "@mui/x-data-grid";
import { DataTable } from "@/components/common/DataTable";
import { SegmentedTabs } from "@/components/common/SegmentedTabs";
import { ErrorState } from "@/components/common/states";
import { useFetch } from "@/components/common/useFetch";
import ChartCard from "@/components/shared/ChartCard";
import CommonLineAreaChart from "@/components/shared/charts/CommonLineAreaChart";
import CommonPieChart from "@/components/shared/charts/CommonPieChart";
import { countryName, duration } from "../format";
import type { VisitorRow, VisitorsReport } from "../reports";

const FREQ_COLORS = ["#38bdf8", "#6366f1", "#10b981", "#f59e0b"];

export function VisitorsView({ qs }: { qs: string }) {
  const [page, setPage] = useState(0);
  const [pageSize, setPageSize] = useState(10);
  const [only, setOnly] = useState("");

  const params = new URLSearchParams(qs);
  params.set("page", String(page + 1));
  params.set("pageSize", String(pageSize));
  if (only) params.set("only", only);

  const { data, error, loading, reload } = useFetch<VisitorsReport>(`/api/analytics/visitors?${params}`);

  const daily = data?.dailyBreakdown ?? [];
  const freq = data?.frequencyBuckets ?? [];
  const showMarkers = daily.length <= 14;

  const columns: GridColDef<VisitorRow>[] = [
    {
      field: "last_seen_at",
      headerName: "Last seen",
      width: 170,
      valueFormatter: (v: string) => format(new Date(v), "dd MMM yyyy, hh:mm a"),
    },
    {
      field: "first_seen_at",
      headerName: "First seen",
      width: 120,
      valueFormatter: (v: string) => format(new Date(v), "dd MMM yyyy"),
    },
    {
      field: "city",
      headerName: "Where",
      minWidth: 190,
      valueGetter: (_v, r) => [r.city, r.region, countryName(r.country)].filter(Boolean).join(", "),
    },
    {
      field: "device_type",
      headerName: "Device",
      width: 170,
      valueGetter: (_v, r) => [r.device_type, r.browser, r.os].filter(Boolean).join(" · "),
    },
    { field: "session_count", headerName: "Visits", width: 80, type: "number" },
    { field: "pageview_count", headerName: "Pages", width: 80, type: "number" },
    {
      field: "total_active_s",
      headerName: "Active time",
      width: 110,
      valueFormatter: (v: number) => duration(v),
    },
    {
      field: "first_referrer_host",
      headerName: "First source",
      width: 150,
      valueGetter: (_v, r) => r.first_referrer_host || "Direct",
    },
    {
      field: "lead_company",
      headerName: "Became a lead",
      minWidth: 180,
      renderCell: ({ row: r }) =>
        r.lead_id ? (
          <Link href={`/demo-requests/${r.lead_id}`} onClick={(e) => e.stopPropagation()}>
            {r.lead_company}
          </Link>
        ) : r.demo_requested ? (
          "Requested a demo"
        ) : (
          "—"
        ),
    },
  ];

  return (
    <Grid container spacing={2.5}>
      <Grid size={{ xs: 12, lg: 8 }}>
        <ChartCard
          title="New vs returning visitors"
          subtitle="Unique browsers each day (India time): first-time visitors vs those seen on an earlier day"
        >
          {daily.length === 0 ? (
            <Typography variant="body2" color="text.secondary" sx={{ py: 4, textAlign: "center" }}>
              No visitor data in this period yet.
            </Typography>
          ) : (
            <CommonLineAreaChart
              id="analytics-visitors-daily"
              type="area"
              showMarkers={showMarkers}
              height={280}
              legend="top"
              data={daily.map((d) => ({ label: format(new Date(`${d.date}T00:00:00`), "dd MMM") }))}
              xKey="label"
              series={[
                { name: "New visitors", data: daily.map((d) => d.newVisitors) },
                { name: "Returning visitors", data: daily.map((d) => d.returningVisitors) },
              ]}
              colors={["#38bdf8", "#6366f1"]}
              valueFormatter={(v) => String(Math.round(v))}
            />
          )}
        </ChartCard>
      </Grid>

      <Grid size={{ xs: 12, lg: 4 }}>
        <ChartCard title="Visit frequency" subtitle="How many times each visitor has come to the site">
          {freq.length === 0 ? (
            <Typography variant="body2" color="text.secondary" sx={{ py: 4, textAlign: "center" }}>
              No visitor frequency data yet.
            </Typography>
          ) : (
            <CommonPieChart
              id="analytics-visitor-frequency"
              type="donut"
              height={280}
              legend="bottom"
              colors={FREQ_COLORS}
              labels={freq.map((f) => f.label)}
              values={freq.map((f) => f.visitors)}
              valueFormatter={(v) => String(Math.round(v))}
              showExport={false}
            />
          )}
        </ChartCard>
      </Grid>

      <Grid size={12}>
        <ChartCard
          title="Visitor details"
          subtitle="One row per consenting browser seen in this period, newest first."
          action={
            <SegmentedTabs
              value={only}
              onChange={(v) => {
                setOnly(v);
                setPage(0);
              }}
              tabs={[
                { value: "", label: "All" },
                { value: "returning", label: "Returning (2+)" },
                { value: "converted", label: "Asked for a demo" },
                { value: "identified", label: "Known leads" },
              ]}
            />
          }
          noPadding
        >
          {error ? (
            <Box sx={{ p: 2 }}>
              <ErrorState message={error} onRetry={reload} />
            </Box>
          ) : (
            <DataTable<VisitorRow>
              label="Website visitors"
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
              emptyTitle="No visitors in this period"
              emptyHint="Visitors appear after someone accepts analytics on the website."
            />
          )}
        </ChartCard>
      </Grid>
    </Grid>
  );
}
