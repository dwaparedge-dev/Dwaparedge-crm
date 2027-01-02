"use client";
import { useMemo, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import Box from "@mui/material/Box";
import Button from "@mui/material/Button";
import Card from "@mui/material/Card";
import Chip from "@mui/material/Chip";
import Grid from "@mui/material/Grid";
import IconButton from "@mui/material/IconButton";
import MenuItem from "@mui/material/MenuItem";
import Tab from "@mui/material/Tab";
import Table from "@mui/material/Table";
import TableBody from "@mui/material/TableBody";
import TableCell from "@mui/material/TableCell";
import TableHead from "@mui/material/TableHead";
import TableRow from "@mui/material/TableRow";
import Tabs from "@mui/material/Tabs";
import TextField from "@mui/material/TextField";
import Tooltip from "@mui/material/Tooltip";
import Typography from "@mui/material/Typography";
import AddIcon from "@mui/icons-material/Add";
import ArrowForwardIcon from "@mui/icons-material/ArrowForward";
import CheckIcon from "@mui/icons-material/CheckCircleOutlined";
import RefreshIcon from "@mui/icons-material/Refresh";
import WarningIcon from "@mui/icons-material/WarningAmberOutlined";
import { useColorScheme } from "@mui/material/styles";
import { format, parse, parseISO } from "date-fns";
import ChartCard from "@/components/shared/ChartCard";
import BaseChart from "@/components/shared/charts/BaseChart";
import { DashboardBodySkeleton } from "@/components/common/PageSkeletons";
import { PageHeader } from "@/components/common/PageHeader";
import { ErrorState } from "@/components/common/states";
import { useFetch } from "@/components/common/useFetch";
import { RANGE_PRESETS, presetRange, type RangePreset } from "@/lib/dates";
import { formatMoney } from "@/lib/format";
import { RecordPaymentDialog } from "@/features/payments/components/RecordPaymentDialog";
import { deskHref, needsYou } from "@/features/tasks/needs-you";
import { useDeskSummary } from "@/features/tasks/useDeskCounts";
import type { getDashboard } from "../service";
import { compactInr } from "./compact";

type Data = Awaited<ReturnType<typeof getDashboard>>;

const plural = (n: number, one: string, many = `${one}s`) => `${n} ${n === 1 ? one : many}`;
const num = (v: string | number) => Number(v);

// FactoOne (Aris-Factoone) design tokens — full light + dark mode via CSS variables.
const PRIMARY = "#384152";
const SUCCESS = "#059669";
const ERROR = "#DC2626";
const WARNING = "#D78C40";
const TEXT_PRIMARY = "var(--mui-palette-text-primary)";
const TEXT_SECONDARY = "var(--mui-palette-text-secondary)";
const BORDER = "var(--fo-card-border)";
const DIVIDER = "var(--mui-palette-divider)";
const TABLE_HEAD_BG = "var(--fo-table-header-bg)";

/** Clean flat table matching FactoOne's table headers and hairline dividers. */
const tableSx = {
  "& .MuiTableCell-root": {
    py: 2.25,
    px: 4,
    fontSize: "0.8125rem",
    whiteSpace: "nowrap",
    borderColor: DIVIDER,
    color: TEXT_PRIMARY,
  },
  "& .MuiTableCell-head": {
    py: 2.25,
    px: 4,
    fontSize: "0.75rem",
    fontWeight: 600,
    color: TEXT_SECONDARY,
    bgcolor: TABLE_HEAD_BG,
    borderBottom: `1px solid ${DIVIDER}`,
    textTransform: "none",
    letterSpacing: "0.02em",
  },
  "& .MuiTableRow-root:last-child .MuiTableCell-body": { borderBottom: 0 },
  "& .num": { textAlign: "right", fontVariantNumeric: "tabular-nums" },
};

function Delta({ current, previous, invert = false }: { current: number; previous: number; invert?: boolean }) {
  if (previous <= 0) {
    return (
      <Typography component="span" variant="caption" sx={{ color: TEXT_SECONDARY }}>
        {current > 0 ? "New this period" : "No activity"}
      </Typography>
    );
  }
  const pct = Math.round(((current - previous) / previous) * 100);
  const good = pct === 0 ? null : (pct > 0) !== invert;
  return (
    <Typography
      component="span"
      variant="caption"
      sx={{
        fontWeight: 600,
        color: good === null ? TEXT_SECONDARY : good ? "var(--mui-palette-success-main)" : "var(--mui-palette-error-main)",
      }}
    >
      {pct >= 0 ? "▲" : "▼"} {Math.abs(pct)}%
    </Typography>
  );
}

function Kpi({ label, value, footer, href, tone, accent }: { label: string; value: string; footer: React.ReactNode; href: string; tone?: string; accent?: string }) {
  return (
    <Card
      component={Link}
      href={href}
      sx={{
        position: "relative",
        overflow: "hidden",
        display: "flex",
        flexDirection: "column",
        justifyContent: "space-between",
        height: "100%",
        color: "inherit",
        textDecoration: "none",
        p: 3.5,
        borderRadius: "14px",
        border: `1px solid ${BORDER}`,
        boxShadow: "var(--fo-card-shadow)",
        bgcolor: "var(--mui-palette-background-paper)",
        transition: "transform 0.2s ease, box-shadow 0.2s ease",
        "&::before": {
          content: '""',
          position: "absolute",
          top: 0,
          left: 0,
          right: 0,
          height: 3.5,
          background: accent ?? "linear-gradient(135deg, #667eea 0%, #764ba2 100%)",
        },
        "&:hover": {
          transform: "translateY(-2px)",
          boxShadow: "var(--fo-card-shadow-hover)",
        },
      }}
    >
      <Typography sx={{ fontSize: "0.78rem", fontWeight: 600, color: TEXT_SECONDARY, lineHeight: 1.35 }}>
        {label}
      </Typography>
      <Typography
        sx={{
          fontSize: { xs: "1.25rem", sm: "1.5rem" },
          fontWeight: 800,
          lineHeight: 1.25,
          mt: 1.25,
          mb: 0.75,
          letterSpacing: "-0.02em",
          color: tone ?? TEXT_PRIMARY,
          fontVariantNumeric: "tabular-nums",
        }}
      >
        {value}
      </Typography>
      <Box sx={{ minWidth: 0, lineHeight: 1.35 }}>{footer}</Box>
    </Card>
  );
}

/**
 * Tonal "Needs you today" banner matching FactoOne's alert surface tokens.
 */
function NeedsYouToday() {
  const { counts, loaded } = useDeskSummary();
  if (!loaded) return null;
  const figures = needsYou(counts);
  const clear = figures.length === 0;
  const colourOf = (tone: "red" | "amber") => (tone === "red" ? "var(--mui-palette-error-main)" : "var(--mui-palette-warning-main)");

  return (
    <Box
      sx={{
        px: 4,
        py: 2.5,
        borderRadius: "12px",
        bgcolor: clear ? "var(--mui-palette-success-lighterOpacity)" : "var(--mui-palette-warning-lighterOpacity)",
        border: `1px solid ${clear ? "var(--mui-palette-success-main)" : "var(--mui-palette-warning-main)"}`,
        display: "flex",
        alignItems: "center",
        flexWrap: "wrap",
        columnGap: 3.5,
        rowGap: 1.5,
      }}
    >
      <Typography sx={{ fontSize: "0.84rem", fontWeight: 700, color: clear ? "var(--mui-palette-success-main)" : "var(--mui-palette-warning-main)" }}>
        Needs you today
      </Typography>

      {clear && (
        <Box sx={{ display: "flex", alignItems: "center", gap: 1.25, color: "var(--mui-palette-success-main)" }}>
          <CheckIcon sx={{ fontSize: 17 }} />
          <Typography component="span" sx={{ fontSize: "0.8125rem", fontWeight: 500 }}>
            Nothing due today
          </Typography>
        </Box>
      )}

      {figures.map((f, idx) => (
        <Box key={f.key} sx={{ display: "flex", alignItems: "center", gap: 3 }}>
          {idx > 0 && <Box sx={{ width: 4, height: 4, borderRadius: "50%", bgcolor: "var(--mui-palette-divider)" }} />}
          <Box
            component={Link}
            href={deskHref(f.section)}
            aria-label={`${f.value} ${f.label}: open in the Desk`}
            sx={{
              display: "inline-flex",
              alignItems: "center",
              gap: 1.25,
              color: TEXT_PRIMARY,
              textDecoration: "none",
              borderRadius: "6px",
              px: 1,
              mx: -1,
              "&:hover": { textDecoration: "underline" },
            }}
          >
            <Typography
              component="span"
              sx={{
                fontSize: "0.8125rem",
                fontWeight: 700,
                color: colourOf(f.tone),
                fontVariantNumeric: "tabular-nums",
              }}
            >
              {f.value}
            </Typography>
            <Typography component="span" sx={{ fontSize: "0.8125rem", color: TEXT_SECONDARY }}>
              {f.label}
            </Typography>
          </Box>
        </Box>
      ))}

      <Box
        component={Link}
        href={deskHref()}
        sx={{
          display: "inline-flex",
          alignItems: "center",
          gap: 1,
          ml: { sm: "auto" },
          color: "var(--mui-palette-primary-main)",
          textDecoration: "none",
          fontSize: "0.8125rem",
          fontWeight: 600,
          "&:hover": { textDecoration: "underline" },
        }}
      >
        Open my desk <ArrowForwardIcon sx={{ fontSize: 15 }} />
      </Box>
    </Box>
  );
}

const viewAll = (href: string) => (
  <Button
    size="small"
    component={Link}
    href={href}
    endIcon={<ArrowForwardIcon sx={{ fontSize: 14 }} />}
    sx={{
      fontSize: "0.75rem",
      fontWeight: 600,
      color: "var(--mui-palette-primary-main)",
      py: 0.5,
      px: 1.5,
      minWidth: 0,
      "&:hover": { bgcolor: "var(--mui-palette-primary-lighterOpacity)" },
    }}
  >
    View all
  </Button>
);

function StatLine({ label, value, strong, accent }: { label: string; value: React.ReactNode; strong?: boolean; accent?: string }) {
  return (
    <Box
      sx={{
        display: "flex",
        justifyContent: "space-between",
        alignItems: "center",
        py: 1.75,
        borderBottom: `1px solid ${DIVIDER}`,
        "&:last-child": { borderBottom: 0 },
      }}
    >
      <Typography sx={{ fontSize: "0.8125rem", color: strong ? TEXT_PRIMARY : TEXT_SECONDARY, fontWeight: strong ? 700 : 400 }}>
        {label}
      </Typography>
      <Typography sx={{ fontSize: "0.8125rem", color: accent ?? TEXT_PRIMARY, fontWeight: strong ? 700 : 600, fontVariantNumeric: "tabular-nums" }}>
        {value}
      </Typography>
    </Box>
  );
}

const Empty = ({ children }: { children: React.ReactNode }) => (
  <Typography variant="body2" sx={{ color: TEXT_SECONDARY, py: 8, textAlign: "center" }}>
    {children}
  </Typography>
);

/** A table row that opens a record (a real <a> cannot sit directly inside <tbody>). */
function LinkRow({ href, children }: { href: string; children: React.ReactNode }) {
  const router = useRouter();
  return (
    <TableRow
      hover
      tabIndex={0}
      role="link"
      onClick={() => router.push(href)}
      onKeyDown={(e) => { if (e.key === "Enter") router.push(href); }}
      sx={{ cursor: "pointer", "&:hover": { bgcolor: "var(--mui-palette-action-hover) !important" } }}
    >
      {children}
    </TableRow>
  );
}

export function DashboardPage() {
  const { mode, systemMode } = useColorScheme();
  const isDark = (mode === "system" ? systemMode : mode) === "dark";
  const chartTextColor = isDark ? "#cbd5e1" : "#475569";
  const chartGridColor = isDark ? "rgba(234, 234, 255, 0.12)" : "#E2E8F0";
  const [preset, setPreset] = useState<RangePreset | "custom">("this_month");
  const [range, setRange] = useState<[string, string]>(() => presetRange("this_month"));
  const [paying, setPaying] = useState(false);
  const [tab, setTab] = useState(0);
  const { data: d, error, loading, reload } = useFetch<Data>(`/api/dashboard?from=${range[0]}&to=${range[1]}`);

  const rangeValid = range[0] && range[1] && range[0] <= range[1];
  const fmtRange = rangeValid ? `${format(parseISO(range[0]), "dd MMM yyyy")} – ${format(parseISO(range[1]), "dd MMM yyyy")}` : "";

  const calc = useMemo(() => {
    if (!d) return null;
    const invoiced = num(d.billing.invoiced.amount);
    const collected = num(d.billing.collected.amount);
    const outstanding = num(d.billing.outstanding.amount);
    const overdue = num(d.billing.overdue.amount);
    const agingTotal = d.aging.reduce((a, b) => a + b.amount, 0);
    const pipeTotal = d.pipeline.reduce((a, b) => a + num(b.value), 0);
    return {
      invoiced, collected, outstanding, overdue, agingTotal, pipeTotal,
      rate: invoiced > 0 ? (collected / invoiced) * 100 : null,
      overdueShare: outstanding > 0 ? (overdue / outstanding) * 100 : 0,
      avgInvoice: d.billing.invoiced.count > 0 ? invoiced / d.billing.invoiced.count : 0,
      trend6: { invoiced: d.trend.reduce((a, t) => a + t.invoiced, 0), collected: d.trend.reduce((a, t) => a + t.collected, 0) },
    };
  }, [d]);

  const attention = d ? [
    d.demoRequests.new > 0 && { tone: "info" as const, text: `${plural(d.demoRequests.new, "new demo request")}`, href: "/demo-requests?status=new" },
    d.billing.overdue.invoices > 0 && { tone: "error" as const, text: `${plural(d.billing.overdue.invoices, "overdue invoice")} · ${formatMoney(d.billing.overdue.amount)}`, href: "/invoices" },
    d.licenses.expired > 0 && { tone: "error" as const, text: `${plural(d.licenses.expired, "licence")} expired`, href: "/licenses" },
    d.licenses.expiring7 > 0 && { tone: "warning" as const, text: `${plural(d.licenses.expiring7, "licence")} expiring in 7 days`, href: "/licenses" },
    d.sales.salesToBill > 0 && { tone: "info" as const, text: `${plural(d.sales.salesToBill, "sale")} left to bill`, href: "/sales" },
  ].filter(Boolean) as { tone: "error" | "warning" | "info"; text: string; href: string }[] : [];

  const tabs = d ? [
    { label: "Recent invoices", count: d.recentInvoices.length, href: "/invoices" },
    { label: "Recent payments", count: d.recentPayments.length, href: "/payments" },
    { label: "Due in 14 days", count: d.upcomingDues.length, href: "/invoices" },
    { label: "Licences to renew", count: d.expiringLicenses.length, href: "/licenses" },
    { label: "Activity", count: d.recentActivity.length, href: "" },
  ] : [];

  return (
    <>
      <PageHeader
        title="Dashboard"
        subtitle="Billing, receivables and licences"
        actions={
          <>
            <Button component={Link} href="/clients/new" variant="outlined" startIcon={<AddIcon />}>Add client</Button>
            <Button variant="outlined" startIcon={<AddIcon />} onClick={() => setPaying(true)}>Record payment</Button>
            <Button component={Link} href="/licenses/new" variant="outlined" startIcon={<AddIcon />}>Issue license</Button>
            <Button component={Link} href="/invoices/new" variant="contained" startIcon={<AddIcon />}>Create invoice</Button>
          </>
        }
      />

      {/* Filter row matching image.png */}
      <Box sx={{ display: "flex", gap: 2.5, flexWrap: "wrap", mt: 0.5, mb: 4, alignItems: "center" }}>
        <TextField
          select
          size="small"
          label="Period"
          value={preset}
          sx={{ minWidth: 168, "& .MuiOutlinedInput-root": { height: 36, fontSize: "0.8125rem", fontWeight: 500 } }}
          onChange={(e) => {
            const v = e.target.value as RangePreset | "custom";
            setPreset(v);
            if (v !== "custom") setRange(presetRange(v));
          }}
        >
          {RANGE_PRESETS.map((p) => <MenuItem key={p.value} value={p.value}>{p.label}</MenuItem>)}
          <MenuItem value="custom">Custom range</MenuItem>
        </TextField>
        <TextField
          size="small"
          type="date"
          label="From"
          value={range[0]}
          slotProps={{ inputLabel: { shrink: true } }}
          sx={{ "& .MuiOutlinedInput-root": { height: 36, fontSize: "0.8125rem" } }}
          onChange={(e) => { setPreset("custom"); setRange([e.target.value, range[1]]); }}
        />
        <TextField
          size="small"
          type="date"
          label="To"
          value={range[1]}
          slotProps={{ inputLabel: { shrink: true } }}
          sx={{ "& .MuiOutlinedInput-root": { height: 36, fontSize: "0.8125rem" } }}
          onChange={(e) => { setPreset("custom"); setRange([range[0], e.target.value]); }}
        />
        <Tooltip title="Refresh">
          <span>
            <IconButton
              size="small"
              onClick={reload}
              disabled={loading}
              aria-label="Refresh dashboard"
              sx={{
                width: 36,
                height: 36,
                borderRadius: "8px",
                border: `1px solid ${DIVIDER}`,
                color: TEXT_PRIMARY,
                "&:hover": { bgcolor: "var(--mui-palette-action-hover)" },
              }}
            >
              <RefreshIcon fontSize="small" />
            </IconButton>
          </span>
        </Tooltip>
        {d && (
          <Typography variant="caption" sx={{ color: TEXT_SECONDARY, fontSize: "0.75rem" }}>
            Updated {format(new Date(d.generatedAt), "dd MMM, hh:mm a")}
          </Typography>
        )}
        {!rangeValid && (
          <Typography color="error" variant="body2">
            The start date must be on or before the end date.
          </Typography>
        )}
        {attention.length > 0 && (
          <Box sx={{ display: "flex", gap: 1.5, flexWrap: "wrap", alignItems: "center", ml: { lg: "auto" } }}>
            <WarningIcon sx={{ fontSize: 16, color: TEXT_SECONDARY }} />
            {attention.map((a) => (
              <Chip
                key={a.text}
                size="small"
                component={Link}
                href={a.href}
                clickable
                color={a.tone}
                variant="outlined"
                label={a.text}
                sx={{ fontSize: "0.72rem", height: 24 }}
              />
            ))}
          </Box>
        )}
      </Box>

      {error ? (
        <ErrorState message={error} onRetry={reload} />
      ) : !d || !calc ? (
        <DashboardBodySkeleton />
      ) : (
        <Box sx={{ opacity: loading ? 0.6 : 1, display: "grid", gap: 4, pb: 6 }}>
          <NeedsYouToday />

          {/* 6-up KPI strip */}
          <Grid container spacing={3}>
            <Grid size={{ xs: 6, md: 4, xl: 2 }}>
              <Kpi
                label="Invoiced"
                value={compactInr(calc.invoiced)}
                accent="linear-gradient(135deg, #667eea 0%, #764ba2 100%)"
                href="/invoices"
                footer={
                  <Typography variant="caption" sx={{ color: TEXT_SECONDARY, display: "inline-flex", alignItems: "center", gap: 1, flexWrap: "wrap" }}>
                    <span>{plural(d.billing.invoiced.count, "invoice")}</span>
                    <span>·</span>
                    <Delta current={calc.invoiced} previous={d.previous.invoiced} />
                  </Typography>
                }
              />
            </Grid>
            <Grid size={{ xs: 6, md: 4, xl: 2 }}>
              <Kpi
                label="Collected"
                value={compactInr(calc.collected)}
                accent="linear-gradient(135deg, #11998e 0%, #38ef7d 100%)"
                href="/payments"
                footer={
                  <Typography variant="caption" sx={{ color: TEXT_SECONDARY, display: "inline-flex", alignItems: "center", gap: 1, flexWrap: "wrap" }}>
                    <span>{plural(d.billing.collected.count, "payment")}</span>
                    <span>·</span>
                    <Delta current={calc.collected} previous={d.previous.collected} />
                  </Typography>
                }
              />
            </Grid>
            <Grid size={{ xs: 6, md: 4, xl: 2 }}>
              <Kpi
                label="Outstanding today"
                value={compactInr(calc.outstanding)}
                accent="linear-gradient(135deg, #4facfe 0%, #00f2fe 100%)"
                href="/invoices"
                footer={<Typography variant="caption" sx={{ color: TEXT_SECONDARY }}>{plural(d.billing.outstanding.invoices, "open invoice")}</Typography>}
              />
            </Grid>
            <Grid size={{ xs: 6, md: 4, xl: 2 }}>
              <Kpi
                label="Overdue today"
                value={compactInr(calc.overdue)}
                accent="linear-gradient(135deg, #f5576c 0%, #ff6b6b 100%)"
                tone={calc.overdue > 0 ? "var(--mui-palette-error-main)" : undefined}
                href="/invoices"
                footer={
                  <Typography variant="caption" sx={{ color: TEXT_SECONDARY }}>
                    {calc.overdue > 0 ? `${Math.round(calc.overdueShare)}% of outstanding` : "Nothing overdue"}
                  </Typography>
                }
              />
            </Grid>
            <Grid size={{ xs: 6, md: 4, xl: 2 }}>
              <Kpi
                label="Advances today"
                value={compactInr(num(d.billing.advances))}
                accent="linear-gradient(135deg, #f6d365 0%, #fda085 100%)"
                href="/payments"
                footer={<Typography variant="caption" sx={{ color: TEXT_SECONDARY }}>Received, not applied</Typography>}
              />
            </Grid>
            <Grid size={{ xs: 6, md: 4, xl: 2 }}>
              <Kpi
                label="Left to bill"
                value={compactInr(num(d.sales.toBill))}
                accent="linear-gradient(135deg, #a18cd1 0%, #fbc2eb 100%)"
                href="/sales"
                footer={<Typography variant="caption" sx={{ color: TEXT_SECONDARY }}>{plural(d.sales.open, "open sale")}</Typography>}
              />
            </Grid>
          </Grid>

          <Typography variant="caption" sx={{ color: TEXT_SECONDARY, mt: -1.5 }}>
            Invoiced and collected cover {fmtRange}. Cards marked &ldquo;today&rdquo; are as of today.
          </Typography>

          {/* Revenue & collections bar chart + Collection efficiency */}
          <Grid container spacing={4}>
            <Grid size={{ xs: 12, lg: 8 }}>
              <ChartCard title="Revenue & collections" subtitle="Last six months · slate invoiced, emerald collected" height="100%">
                <Box sx={{ display: "grid", gridTemplateColumns: { xs: "repeat(2, 1fr)", sm: "repeat(4, 1fr)" }, gap: 3, mb: 2, mt: 1 }}>
                  {[
                    ["Invoiced (6 mo)", compactInr(calc.trend6.invoiced)],
                    ["Collected (6 mo)", compactInr(calc.trend6.collected)],
                    ["Monthly average", compactInr(calc.trend6.collected / Math.max(d.trend.length, 1))],
                    ["Collection rate", calc.trend6.invoiced > 0 ? `${Math.round((calc.trend6.collected / calc.trend6.invoiced) * 100)}%` : "–"],
                  ].map(([l, v]) => (
                    <Box key={l}>
                      <Typography variant="caption" sx={{ color: TEXT_SECONDARY, display: "block", fontSize: "0.72rem" }}>{l}</Typography>
                      <Typography sx={{ fontWeight: 700, fontSize: "0.95rem", color: TEXT_PRIMARY, mt: 0.5, fontVariantNumeric: "tabular-nums" }}>
                        {v}
                      </Typography>
                    </Box>
                  ))}
                </Box>
                <BaseChart
                  type="bar"
                  height={232}
                  series={[
                    { name: "Invoiced", data: d.trend.map((t) => t.invoiced) },
                    { name: "Collected", data: d.trend.map((t) => t.collected) },
                  ]}
                  options={{
                    colors: [isDark ? "#8589FF" : PRIMARY, SUCCESS],
                    chart: { toolbar: { show: false }, fontFamily: "inherit" },
                    plotOptions: {
                      bar: {
                        columnWidth: "44%",
                        borderRadius: 5,
                        borderRadiusApplication: "end",
                      },
                    },
                    dataLabels: { enabled: false },
                    stroke: { show: true, width: 3, colors: ["transparent"] },
                    xaxis: {
                      categories: d.trend.map((t) => format(parse(t.month, "yyyy-MM", new Date()), "MMM")),
                      axisBorder: { show: false },
                      axisTicks: { show: false },
                      labels: { style: { colors: chartTextColor, fontSize: "12px" } },
                    },
                    yaxis: {
                      labels: {
                        formatter: (val: number) => compactInr(val),
                        style: { colors: chartTextColor, fontSize: "11px" },
                      },
                    },
                    grid: {
                      borderColor: chartGridColor,
                      strokeDashArray: 4,
                      yaxis: { lines: { show: true } },
                    },
                    legend: { show: false },
                    tooltip: {
                      theme: isDark ? "dark" : "light",
                      y: { formatter: (val: number) => formatMoney(val.toFixed(2)) },
                    },
                  }}
                />
              </ChartCard>
            </Grid>

            <Grid size={{ xs: 12, lg: 4 }}>
              <ChartCard title="Collection efficiency" subtitle="Selected period" height="100%">
                <Box sx={{ mt: 2, mb: 3 }}>
                  <Typography
                    sx={{
                      fontSize: "2.15rem",
                      fontWeight: 800,
                      lineHeight: 1.15,
                      letterSpacing: "-0.025em",
                      color: TEXT_PRIMARY,
                      fontVariantNumeric: "tabular-nums",
                    }}
                  >
                    {calc.rate === null ? "–" : `${Math.round(calc.rate)}%`}
                  </Typography>
                </Box>
                <Box>
                  <StatLine label="Average days to pay" value={d.efficiency.avgDaysToPay === null ? "–" : Math.round(d.efficiency.avgDaysToPay)} />
                  <StatLine label="Paid by due date" value={d.efficiency.onTimeShare === null ? "–" : `${Math.round(d.efficiency.onTimeShare * 100)}%`} />
                  <StatLine label="Average invoice value" value={calc.avgInvoice > 0 ? formatMoney(calc.avgInvoice.toFixed(0)) : "–"} />
                </Box>
              </ChartCard>
            </Grid>
          </Grid>

          {/* Receivables ageing + Top outstanding clients */}
          <Grid container spacing={4}>
            <Grid size={{ xs: 12, lg: 5 }}>
              <ChartCard title="Receivables ageing" subtitle="As of today" action={viewAll("/invoices")} noPadding height="100%">
                <Box sx={{ overflowX: "auto" }}>
                  <Table size="small" sx={tableSx}>
                    <TableHead>
                      <TableRow>
                        <TableCell>Age</TableCell>
                        <TableCell className="num">Invoices</TableCell>
                        <TableCell className="num">Amount</TableCell>
                        <TableCell className="num">Share</TableCell>
                      </TableRow>
                    </TableHead>
                    <TableBody>
                      {d.aging.map((b) => (
                        <TableRow key={b.key}>
                          <TableCell sx={{ fontWeight: 500 }}>{b.label}</TableCell>
                          <TableCell className="num">{b.count}</TableCell>
                          <TableCell className="num" sx={{ fontWeight: 500 }}>{formatMoney(b.amount.toFixed(2))}</TableCell>
                          <TableCell className="num" sx={{ color: TEXT_SECONDARY }}>
                            {calc.agingTotal > 0 ? `${Math.round((b.amount / calc.agingTotal) * 100)}%` : "0%"}
                          </TableCell>
                        </TableRow>
                      ))}
                      <TableRow sx={{ "& td": { fontWeight: 700, color: TEXT_PRIMARY, borderTop: `1px solid ${DIVIDER}` } }}>
                        <TableCell>Total</TableCell>
                        <TableCell className="num">{d.aging.reduce((a, b) => a + b.count, 0)}</TableCell>
                        <TableCell className="num">{formatMoney(calc.agingTotal.toFixed(2))}</TableCell>
                        <TableCell />
                      </TableRow>
                    </TableBody>
                  </Table>
                </Box>
              </ChartCard>
            </Grid>

            <Grid size={{ xs: 12, lg: 7 }}>
              <ChartCard title="Top outstanding clients" subtitle="As of today" action={viewAll("/clients")} noPadding height="100%">
                {d.topDebtors.length === 0 ? (
                  <Empty>No client owes anything.</Empty>
                ) : (
                  <Box sx={{ overflowX: "auto" }}>
                    <Table size="small" sx={tableSx}>
                      <TableHead>
                        <TableRow>
                          <TableCell>Client</TableCell>
                          <TableCell className="num">Open</TableCell>
                          <TableCell className="num">Oldest</TableCell>
                          <TableCell>Status</TableCell>
                          <TableCell className="num">Amount</TableCell>
                        </TableRow>
                      </TableHead>
                      <TableBody>
                        {d.topDebtors.map((c) => {
                          const hasOverdue = num(c.overdue) > 0;
                          return (
                            <LinkRow key={c.clientId} href={`/clients/${c.clientId}`}>
                              <TableCell sx={{ fontWeight: 600, maxWidth: 220, overflow: "hidden", textOverflow: "ellipsis" }}>
                                {c.name}
                              </TableCell>
                              <TableCell className="num">{c.invoices}</TableCell>
                              <TableCell className="num" sx={{ color: TEXT_SECONDARY }}>
                                {c.oldestDays > 0 ? `${c.oldestDays}d` : "–"}
                              </TableCell>
                              <TableCell>
                                <Chip
                                  size="small"
                                  label={hasOverdue ? "Overdue" : "On track"}
                                  color={hasOverdue ? "error" : "success"}
                                  sx={{ height: 22, fontSize: "0.7rem", fontWeight: 600 }}
                                />
                              </TableCell>
                              <TableCell className="num" sx={{ fontWeight: 600 }}>
                                {formatMoney(c.balance)}
                              </TableCell>
                            </LinkRow>
                          );
                        })}
                      </TableBody>
                    </Table>
                  </Box>
                )}
              </ChartCard>
            </Grid>
          </Grid>

          {/* GST summary, Sales pipeline, Licence health */}
          <Grid container spacing={4}>
            <Grid size={{ xs: 12, md: 6, lg: 4 }}>
              <ChartCard title="GST summary" subtitle={`Invoices issued ${fmtRange}`} height="100%">
                <StatLine label="Taxable value" value={formatMoney(d.gst.taxable)} />
                <StatLine label="CGST" value={formatMoney(d.gst.cgst)} />
                <StatLine label="SGST" value={formatMoney(d.gst.sgst)} />
                <StatLine label="IGST" value={formatMoney(d.gst.igst)} />
                <StatLine label="Total tax" value={formatMoney(d.gst.tax)} strong />
                <StatLine label="Invoice value" value={formatMoney(d.gst.total)} strong />
              </ChartCard>
            </Grid>

            <Grid size={{ xs: 12, md: 6, lg: 4 }}>
              <ChartCard title="Sales pipeline" subtitle="Order value by stage" action={viewAll("/sales")} noPadding height="100%">
                <Box sx={{ overflowX: "auto" }}>
                  <Table size="small" sx={tableSx}>
                    <TableHead>
                      <TableRow>
                        <TableCell>Stage</TableCell>
                        <TableCell className="num">Sales</TableCell>
                        <TableCell className="num">Value</TableCell>
                        <TableCell className="num">Share</TableCell>
                      </TableRow>
                    </TableHead>
                    <TableBody>
                      {(["draft", "confirmed", "completed"] as const).map((st) => {
                        const r = d.pipeline.find((p) => p.status === st);
                        const share = calc.pipeTotal > 0 ? Math.round((num(r?.value ?? 0) / calc.pipeTotal) * 100) : 0;
                        return (
                          <TableRow key={st}>
                            <TableCell sx={{ fontWeight: 500, textTransform: "capitalize" }}>{st}</TableCell>
                            <TableCell className="num">{r?.count ?? 0}</TableCell>
                            <TableCell className="num" sx={{ fontWeight: 500 }}>{formatMoney(num(r?.value ?? 0).toFixed(0))}</TableCell>
                            <TableCell className="num" sx={{ color: TEXT_SECONDARY }}>{share}%</TableCell>
                          </TableRow>
                        );
                      })}
                      <TableRow sx={{ "& td": { fontWeight: 700, borderTop: `1px solid ${DIVIDER}` } }}>
                        <TableCell>Total</TableCell>
                        <TableCell className="num">{d.pipeline.reduce((a, b) => a + b.count, 0)}</TableCell>
                        <TableCell className="num">{formatMoney(calc.pipeTotal.toFixed(0))}</TableCell>
                        <TableCell />
                      </TableRow>
                    </TableBody>
                  </Table>
                </Box>
                <Box sx={{ px: 4, py: 2.5, borderTop: `1px solid ${DIVIDER}` }}>
                  <Typography variant="caption" sx={{ color: TEXT_SECONDARY }}>
                    Still to bill on confirmed sales:{" "}
                  </Typography>
                  <Typography variant="caption" sx={{ fontWeight: 700, color: TEXT_PRIMARY, fontVariantNumeric: "tabular-nums" }}>
                    {formatMoney(d.sales.toBill)}
                  </Typography>
                </Box>
              </ChartCard>
            </Grid>

            <Grid size={{ xs: 12, lg: 4 }}>
              <ChartCard title="Licence health" subtitle={`${formatMoney(d.licenses.renewals30.expectedValue)} renewing in 30 days`} action={viewAll("/licenses")} height="100%">
                <Box>
                  <StatLine label="Active" value={d.licenses.active} />
                  <StatLine label="Expiring in 30 days" value={d.licenses.expiring30} accent={d.licenses.expiring30 > 0 ? WARNING : undefined} />
                  <StatLine label="Expired" value={d.licenses.expired} accent={d.licenses.expired > 0 ? ERROR : undefined} />
                  <StatLine label="Pending" value={d.licenses.pending} />
                  {d.expiringLicenses.slice(0, 2).map((l) => {
                    const days = Number(l.days_remaining);
                    return (
                      <Box
                        key={String(l.id)}
                        component={Link}
                        href={`/licenses/${l.id}`}
                        sx={{
                          display: "flex",
                          justifyContent: "space-between",
                          alignItems: "center",
                          gap: 2,
                          py: 1.75,
                          borderBottom: `1px solid ${DIVIDER}`,
                          textDecoration: "none",
                          color: TEXT_PRIMARY,
                          "&:last-child": { borderBottom: 0 },
                          "&:hover": { textDecoration: "underline" },
                        }}
                      >
                        <Typography sx={{ fontSize: "0.8125rem", fontWeight: 600, minWidth: 0, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>
                          {String(l.client_name)}
                        </Typography>
                        <Typography
                          sx={{
                            fontSize: "0.8125rem",
                            fontWeight: 600,
                            flexShrink: 0,
                            color: days < 0 ? ERROR : days <= 7 ? WARNING : TEXT_PRIMARY,
                            fontVariantNumeric: "tabular-nums",
                          }}
                        >
                          {days < 0 ? `${-days}d overdue` : days === 0 ? "today" : `in ${days} day${days === 1 ? "" : "s"}`}
                        </Typography>
                      </Box>
                    );
                  })}
                </Box>
              </ChartCard>
            </Grid>
          </Grid>

          {/* Bottom tabbed card */}
          <Card sx={{ borderRadius: "16px", border: `1px solid ${BORDER}`, boxShadow: "var(--fo-chart-shadow)", overflow: "hidden", bgcolor: "var(--mui-palette-background-paper)" }}>
            <Box
              sx={{
                display: "flex",
                alignItems: "center",
                justifyContent: "space-between",
                gap: 2,
                px: 3,
                bgcolor: "var(--fo-toolbar-bg)",
                borderBottom: `1px solid ${DIVIDER}`,
              }}
            >
              <Tabs
                value={tab}
                onChange={(_, v) => setTab(v)}
                variant="scrollable"
                scrollButtons="auto"
                sx={{
                  minHeight: 46,
                  borderBottom: 0,
                  "& .MuiTabs-indicator": { height: 2.5, bgcolor: "var(--mui-palette-primary-main)" },
                  "& .MuiTab-root": {
                    minHeight: 46,
                    px: 2.5,
                    fontSize: "0.8125rem",
                    fontWeight: 500,
                    color: TEXT_SECONDARY,
                    textTransform: "none",
                    "&.Mui-selected": { color: "var(--mui-palette-primary-main)", fontWeight: 700 },
                  },
                }}
              >
                {tabs.map((t) => <Tab key={t.label} label={`${t.label} (${t.count})`} />)}
              </Tabs>
              {tabs[tab]?.href && <Box sx={{ display: { xs: "none", sm: "block" }, flexShrink: 0 }}>{viewAll(tabs[tab].href)}</Box>}
            </Box>

            <Box sx={{ minHeight: 160, overflowX: "auto" }}>
              {tab === 0 && (d.recentInvoices.length === 0 ? <Empty>No invoices yet.</Empty> : (
                <Table size="small" sx={tableSx}>
                  <TableHead><TableRow><TableCell>Invoice</TableCell><TableCell>Client</TableCell><TableCell>Date</TableCell><TableCell>Status</TableCell><TableCell className="num">Amount</TableCell></TableRow></TableHead>
                  <TableBody>
                    {d.recentInvoices.map((i) => (
                      <LinkRow key={String(i.id)} href={`/invoices/${i.id}`}>
                        <TableCell sx={{ fontWeight: 600 }}>{String(i.invoice_number ?? "Draft")}</TableCell>
                        <TableCell>{String(i.client_name)}</TableCell>
                        <TableCell sx={{ color: TEXT_SECONDARY }}>{format(parseISO(String(i.issue_date)), "dd MMM yyyy")}</TableCell>
                        <TableCell>
                          <Chip
                            size="small"
                            color={i.paid ? "success" : i.status === "issued" ? "info" : "default"}
                            label={i.status === "issued" ? (i.paid ? "Paid" : "Issued") : String(i.status)}
                            sx={{ height: 22, fontSize: "0.7rem", textTransform: "capitalize" }}
                          />
                        </TableCell>
                        <TableCell className="num" sx={{ fontWeight: 600 }}>{formatMoney(String(i.total))}</TableCell>
                      </LinkRow>
                    ))}
                  </TableBody>
                </Table>
              ))}
              {tab === 1 && (d.recentPayments.length === 0 ? <Empty>No payments recorded yet.</Empty> : (
                <Table size="small" sx={tableSx}>
                  <TableHead><TableRow><TableCell>Receipt</TableCell><TableCell>Client</TableCell><TableCell>Date</TableCell><TableCell>Method</TableCell><TableCell className="num">Amount</TableCell></TableRow></TableHead>
                  <TableBody>
                    {d.recentPayments.map((p) => (
                      <LinkRow key={p.id} href={`/payments/${p.id}`}>
                        <TableCell sx={{ fontWeight: 600 }}>{p.receiptNumber}</TableCell>
                        <TableCell>{p.clientName}</TableCell>
                        <TableCell sx={{ color: TEXT_SECONDARY }}>{format(parseISO(p.date), "dd MMM yyyy")}</TableCell>
                        <TableCell sx={{ color: TEXT_SECONDARY }}>{p.method}</TableCell>
                        <TableCell className="num" sx={{ fontWeight: 600, color: "var(--mui-palette-success-main)" }}>{formatMoney(p.amount)}</TableCell>
                      </LinkRow>
                    ))}
                  </TableBody>
                </Table>
              ))}
              {tab === 2 && (d.upcomingDues.length === 0 ? <Empty>Nothing falls due in the next two weeks.</Empty> : (
                <Table size="small" sx={tableSx}>
                  <TableHead><TableRow><TableCell>Invoice</TableCell><TableCell>Client</TableCell><TableCell>Due date</TableCell><TableCell>Due in</TableCell><TableCell className="num">Balance</TableCell></TableRow></TableHead>
                  <TableBody>
                    {d.upcomingDues.map((u) => (
                      <LinkRow key={u.id} href={`/invoices/${u.id}`}>
                        <TableCell sx={{ fontWeight: 600 }}>{u.invoiceNumber}</TableCell>
                        <TableCell>{u.clientName}</TableCell>
                        <TableCell sx={{ color: TEXT_SECONDARY }}>{format(parseISO(u.dueDate), "dd MMM yyyy")}</TableCell>
                        <TableCell>
                          <Chip
                            size="small"
                            color={u.days <= 2 ? "warning" : "default"}
                            label={u.days === 0 ? "Today" : `${u.days} day${u.days === 1 ? "" : "s"}`}
                            sx={{ height: 22, fontSize: "0.7rem" }}
                          />
                        </TableCell>
                        <TableCell className="num" sx={{ fontWeight: 600 }}>{formatMoney(u.balance)}</TableCell>
                      </LinkRow>
                    ))}
                  </TableBody>
                </Table>
              ))}
              {tab === 3 && (d.expiringLicenses.length === 0 ? <Empty>No licences are due for renewal in the next 30 days.</Empty> : (
                <Table size="small" sx={tableSx}>
                  <TableHead><TableRow><TableCell>Licence</TableCell><TableCell>Client</TableCell><TableCell>Product</TableCell><TableCell>Expires</TableCell><TableCell>Status</TableCell><TableCell className="num">Renewal</TableCell></TableRow></TableHead>
                  <TableBody>
                    {d.expiringLicenses.map((l) => {
                      const days = Number(l.days_remaining);
                      return (
                        <LinkRow key={String(l.id)} href={`/licenses/${l.id}`}>
                          <TableCell sx={{ fontWeight: 600 }}>{String(l.license_identifier)}</TableCell>
                          <TableCell>{String(l.client_name)}</TableCell>
                          <TableCell>{String(l.product_name)}</TableCell>
                          <TableCell sx={{ color: TEXT_SECONDARY }}>{format(parseISO(String(l.expiry_date)), "dd MMM yyyy")}</TableCell>
                          <TableCell>
                            <Chip
                              size="small"
                              color={days < 0 ? "error" : days <= 7 ? "warning" : "default"}
                              label={days < 0 ? `${-days}d overdue` : `${days}d left`}
                              sx={{ height: 22, fontSize: "0.7rem" }}
                            />
                          </TableCell>
                          <TableCell className="num">{l.renewal_price ? formatMoney(String(l.renewal_price)) : "–"}</TableCell>
                        </LinkRow>
                      );
                    })}
                  </TableBody>
                </Table>
              ))}
              {tab === 4 && (d.recentActivity.length === 0 ? <Empty>Nothing has happened yet.</Empty> : (
                <Table size="small" sx={tableSx}>
                  <TableHead><TableRow><TableCell>When</TableCell><TableCell>User</TableCell><TableCell>Activity</TableCell></TableRow></TableHead>
                  <TableBody>
                    {d.recentActivity.map((a) => (
                      <TableRow key={String(a.id)} hover sx={{ "&:hover": { bgcolor: "var(--mui-palette-action-hover) !important" } }}>
                        <TableCell sx={{ color: TEXT_SECONDARY }}>{format(new Date(String(a.created_at)), "dd MMM, hh:mm a")}</TableCell>
                        <TableCell sx={{ fontWeight: 500 }}>{String(a.actor_name ?? "System")}</TableCell>
                        <TableCell sx={{ whiteSpace: "normal !important" }}>{String(a.summary)}</TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              ))}
            </Box>
          </Card>
        </Box>
      )}
      {paying && <RecordPaymentDialog onClose={() => setPaying(false)} onSaved={() => { setPaying(false); reload(); }} />}
    </>
  );
}