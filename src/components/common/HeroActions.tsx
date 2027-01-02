import Box from "@mui/material/Box";

/** Stacked glass action buttons matching FactoOne's dark detail-view hero panel. */
export function HeroActions({ children }: { children: React.ReactNode }) {
  return (
    <Box
      sx={{
        display: "flex",
        flexDirection: "column",
        gap: 1.5,
        width: "100%",
        "& .MuiButton-root": { minHeight: 40, borderRadius: "10px", fontSize: "0.8125rem", fontWeight: 700, textTransform: "none", boxShadow: "none" },
        "& .MuiButton-contained": { bgcolor: "#FFFFFF", color: "#242B37", "&:hover": { bgcolor: "rgba(255, 255, 255, 0.9)" } },
        "& .MuiButton-outlined": {
          color: "#FFFFFF",
          borderColor: "rgba(255, 255, 255, 0.28)",
          bgcolor: "rgba(255, 255, 255, 0.08)",
          "&:hover": { bgcolor: "rgba(255, 255, 255, 0.16)", borderColor: "rgba(255, 255, 255, 0.45)" },
        },
        "& .MuiButton-outlinedError": {
          color: "#f87171",
          borderColor: "rgba(248, 113, 113, 0.45)",
          bgcolor: "rgba(248, 113, 113, 0.1)",
          "&:hover": { bgcolor: "rgba(248, 113, 113, 0.2)", borderColor: "#f87171" },
        },
        "& .MuiButton-outlinedWarning": {
          color: "#fbbf24",
          borderColor: "rgba(251, 191, 36, 0.45)",
          bgcolor: "rgba(251, 191, 36, 0.1)",
          "&:hover": { bgcolor: "rgba(251, 191, 36, 0.2)", borderColor: "#fbbf24" },
        },
        "& .Mui-disabled": {
          opacity: 0.45,
          color: "#FFFFFF !important",
          bgcolor: "rgba(255, 255, 255, 0.08) !important",
          borderColor: "rgba(255, 255, 255, 0.18) !important",
        },
      }}
    >
      {children}
    </Box>
  );
}
