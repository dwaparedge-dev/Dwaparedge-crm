"use client";
import Box from "@mui/material/Box";
import Card from "@mui/material/Card";
import Grid from "@mui/material/Grid";
import Skeleton from "@mui/material/Skeleton";
import ChartSkeleton from "@/components/shared/skeletons/ChartSkeleton";
import TableSkeleton from "@/components/shared/skeletons/TableSkeleton";
import { DetailViewLayout } from "@/components/shared/DetailView";

const cardSx = {
  borderRadius: "14px",
  border: "1px solid var(--fo-card-border)",
  boxShadow: "var(--fo-card-shadow)",
  bgcolor: "var(--mui-palette-background-paper)",
  overflow: "hidden",
} as const;

/** The page banner (title + actions) while the page loads. */
function BannerSkeleton() {
  return <Skeleton variant="rounded" height={80} sx={{ borderRadius: "12px" }} />;
}

function StatRowSkeleton({ count = 4 }: { count?: number }) {
  return (
    <Box sx={{ display: "grid", gridTemplateColumns: { xs: "repeat(2, minmax(0, 1fr))", md: `repeat(${count}, minmax(0, 1fr))` }, gap: { xs: 1.5, md: 2.5 }, my: 3 }}>
      {Array.from({ length: count }, (_, i) => <Skeleton key={i} variant="rounded" height={92} sx={{ borderRadius: "14px" }} />)}
    </Box>
  );
}

/** Banner, stat cards, search bar and a table: the shape of every list page. */
export function ListPageSkeleton({ stats = 4 }: { stats?: number }) {
  return (
    <Box aria-busy="true" aria-label="Loading page">
      <BannerSkeleton />
      {stats > 0 && <StatRowSkeleton count={stats} />}
      <Skeleton variant="rounded" height={60} sx={{ my: 2.5, borderRadius: "12px" }} />
      <Card sx={cardSx}>
        <Box sx={{ display: "flex", justifyContent: "space-between", gap: 2, px: 3, py: 2, borderBottom: "1px solid var(--mui-palette-divider)" }}>
          <Skeleton variant="rounded" width={220} height={36} />
          <Box sx={{ display: "flex", gap: 1 }}><Skeleton variant="rounded" width={36} height={36} /><Skeleton variant="rounded" width={36} height={36} /></Box>
        </Box>
        <TableSkeleton standalone={false} rowCount={7} columnCount={6} showPagination />
      </Card>
    </Box>
  );
}

/** Sidebar, metric strip and a tabbed card: the shape of every record page. */
export function DetailPageSkeleton() {
  return <DetailViewLayout isLoading sidebar={null}>{null}</DetailViewLayout>;
}

/** KPI cards and chart cards (the dashboard below its banner and filters). */
export function DashboardBodySkeleton() {
  return (
    <Box aria-busy="true" aria-label="Loading dashboard">
      <Box sx={{ display: "grid", gridTemplateColumns: { xs: "repeat(2, minmax(0, 1fr))", lg: "repeat(6, minmax(0, 1fr))" }, gap: 2.5, mb: 3 }}>
        {Array.from({ length: 6 }, (_, i) => <Skeleton key={i} variant="rounded" height={106} sx={{ borderRadius: "14px" }} />)}
      </Box>
      <Grid container spacing={3}>
        <Grid size={{ xs: 12, lg: 8 }}><Card sx={{ ...cardSx, p: 3 }}><Skeleton variant="text" width={180} /><ChartSkeleton variant="area" height={280} /></Card></Grid>
        <Grid size={{ xs: 12, lg: 4 }}><Card sx={{ ...cardSx, p: 3 }}><Skeleton variant="text" width={160} /><ChartSkeleton variant="donut" height={280} /></Card></Grid>
        <Grid size={{ xs: 12, lg: 6 }}><Card sx={{ ...cardSx, p: 3 }}><TableSkeleton standalone={false} rowCount={5} columnCount={4} /></Card></Grid>
        <Grid size={{ xs: 12, lg: 6 }}><Card sx={{ ...cardSx, p: 3 }}><TableSkeleton standalone={false} rowCount={5} columnCount={4} /></Card></Grid>
      </Grid>
    </Box>
  );
}

/** Banner, filters, then the dashboard body. */
export function DashboardSkeleton() {
  return (
    <Box>
      <BannerSkeleton />
      <Box sx={{ display: "flex", gap: 2, my: 2.5 }}>
        <Skeleton variant="rounded" width={180} height={40} />
        <Skeleton variant="rounded" width={150} height={40} sx={{ display: { xs: "none", sm: "block" } }} />
        <Skeleton variant="rounded" width={150} height={40} sx={{ display: { xs: "none", sm: "block" } }} />
      </Box>
      <DashboardBodySkeleton />
    </Box>
  );
}

/** Banner and stacked form cards (settings). */
export function FormPageSkeleton() {
  return (
    <Box aria-busy="true" aria-label="Loading page">
      <BannerSkeleton />
      <Skeleton variant="rounded" height={46} width={320} sx={{ my: 2.5 }} />
      <Card sx={{ ...cardSx, p: 4 }}>
        <Skeleton variant="text" width={160} height={28} />
        <Grid container spacing={2.5} sx={{ mt: 1 }}>
          {Array.from({ length: 8 }, (_, i) => <Grid key={i} size={{ xs: 12, md: 6 }}><Skeleton variant="rounded" height={52} /></Grid>)}
        </Grid>
      </Card>
    </Box>
  );
}

/** The app frame (sidebar, floating navbar, rounded content panel) while the signed-in user is being checked. */
export function ShellSkeleton() {
  return (
    <Box aria-busy="true" aria-label="Loading" sx={{ display: "flex", minHeight: "100vh", bgcolor: "var(--mui-palette-background-default)" }}>
      <Box sx={{ display: { xs: "none", md: "block" }, width: 260, flexShrink: 0, p: 3 }}>
        <Skeleton variant="rounded" height={44} sx={{ mb: 4 }} />
        {Array.from({ length: 8 }, (_, i) => <Skeleton key={i} variant="rounded" height={38} sx={{ mb: 1.5 }} />)}
      </Box>
      <Box sx={{ flexGrow: 1, minWidth: 0 }}>
        <Box sx={{ px: { xs: 2, md: 3 }, pt: 3, pb: 3 }}><Skeleton variant="rounded" height={56} sx={{ borderRadius: "14px" }} /></Box>
        <Box sx={{ bgcolor: "var(--fo-main-bg)", px: { xs: 2.5, md: 4 }, pt: { xs: 3, md: 4 }, pb: 6, borderTopLeftRadius: { lg: "16px" }, minHeight: "75vh" }}>
          <ListPageSkeleton />
        </Box>
      </Box>
    </Box>
  );
}
