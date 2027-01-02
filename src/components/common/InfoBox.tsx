import Box from "@mui/material/Box";
import Typography from "@mui/material/Typography";

/** A labelled value in a clean FactoOne-styled detail info box. */
export function InfoBox({ label, children }: { label: string; children?: React.ReactNode }) {
  return (
    <Box
      sx={{
        p: 3.5,
        height: "100%",
        borderRadius: "10px",
        bgcolor: "var(--fo-track-bg)",
        border: "1px solid var(--mui-palette-divider)",
      }}
    >
      <Typography variant="caption" sx={{ display: "block", fontWeight: 600, color: "var(--mui-palette-text-secondary)", mb: 0.75 }}>
        {label}
      </Typography>
      <Typography variant="body1" component="div" sx={{ fontWeight: 600, color: "var(--mui-palette-text-primary)", whiteSpace: "pre-line", wordBreak: "break-word" }}>
        {children || "—"}
      </Typography>
    </Box>
  );
}

/** Small uppercase heading used between groups of boxes. */
export function SectionLabel({ children }: { children: React.ReactNode }) {
  return (
    <Typography
      variant="caption"
      sx={{
        display: "block",
        fontWeight: 700,
        textTransform: "uppercase",
        letterSpacing: "0.06em",
        color: "var(--mui-palette-text-secondary)",
        mt: 5,
        mb: 2.5,
        "&:first-of-type": { mt: 0 },
      }}
    >
      {children}
    </Typography>
  );
}
