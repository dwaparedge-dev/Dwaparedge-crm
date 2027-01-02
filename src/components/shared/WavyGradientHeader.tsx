"use client";

import React from "react";
import Box from "@mui/material/Box";
import Typography from "@mui/material/Typography";
import { useTheme, alpha, darken, lighten, type Theme } from "@mui/material/styles";
import { keyframes } from "@emotion/react";

interface WavyGradientHeaderProps {
  title: React.ReactNode;
  subtitle?: React.ReactNode;
  children?: React.ReactNode;
  compact?: boolean;
  type?: "default" | "split";
}

const gradientMove = keyframes`
  0% { background-position: 100% 50%; }
  100% { background-position: 0% 50%; }
`;

/** Exact FactoOne canonical action button styling on the animated primary gradient banner. */
const gradientActionsSx = (theme: Theme) => ({
  display: "flex",
  alignItems: "center",
  justifyContent: { xs: "flex-start", sm: "flex-end" },
  gap: theme.spacing(2),
  flexWrap: "wrap" as const,
  flexShrink: { xs: 1, sm: 0 },
  width: { xs: "100%", sm: "auto" },
  maxWidth: "100%",
  minWidth: 0,
  "& .MuiButton-root": {
    minHeight: 38,
    margin: 0,
    paddingInline: theme.spacing(4),
    paddingBlock: theme.spacing(1.5),
    fontSize: "0.84rem",
    fontWeight: 600,
    lineHeight: 1.2,
    textTransform: "none",
    borderRadius: "10px",
    boxShadow: "none",
    whiteSpace: "nowrap",
    transition: "background-color 0.2s ease, border-color 0.2s ease, transform 0.2s ease",
    "& .MuiButton-startIcon": { marginRight: theme.spacing(1.5), marginLeft: 0 },
    "& .MuiButton-startIcon > *, & .MuiButton-startIcon svg": { fontSize: "1.05rem" },
  },
  "& .MuiButton-contained:not(.Mui-disabled)": {
    fontWeight: 700,
    backgroundColor: "#FFFFFF",
    color: "#242B37",
    border: "1px solid transparent",
    "&:hover": {
      backgroundColor: "rgba(255, 255, 255, 0.9)",
      boxShadow: "none",
      transform: "translateY(-1px)",
    },
  },
  "& .MuiButton-contained.Mui-disabled": {
    fontWeight: 700,
    backgroundColor: "rgba(255, 255, 255, 0.2)",
    color: "rgba(255, 255, 255, 0.55)",
    border: "1px solid transparent",
  },
  "& .MuiButton-outlined:not(.Mui-disabled), & .MuiButton-text:not(.Mui-disabled)": {
    color: "#FFFFFF",
    backgroundColor: "rgba(255, 255, 255, 0.14)",
    border: "1px solid rgba(255, 255, 255, 0.4)",
    backdropFilter: "blur(8px)",
    "&:hover": {
      backgroundColor: "rgba(255, 255, 255, 0.24)",
      borderColor: "#FFFFFF",
      transform: "translateY(-1px)",
    },
  },
  "& .MuiButton-outlined.Mui-disabled, & .MuiButton-text.Mui-disabled": {
    color: "rgba(255, 255, 255, 0.5)",
    backgroundColor: "rgba(255, 255, 255, 0.08)",
    border: "1px solid rgba(255, 255, 255, 0.22)",
  },
  "& .MuiIconButton-root": {
    color: "#FFFFFF",
    "&:hover": { backgroundColor: "rgba(255, 255, 255, 0.16)" },
  },
  [theme.breakpoints.down("sm")]: {
    gap: theme.spacing(2),
    "& > *": { flex: "1 1 calc(50% - 4px)", minWidth: 0 },
    "& .MuiButton-root": {
      width: "100%",
      minWidth: 0,
      height: "auto",
      minHeight: 36,
      paddingInline: theme.spacing(2),
      paddingBlock: theme.spacing(1.5),
      fontSize: "0.75rem",
      fontWeight: 700,
      lineHeight: 1.15,
      whiteSpace: "normal",
      textAlign: "center",
      borderRadius: "8px",
      "& .MuiButton-startIcon": { marginRight: theme.spacing(1), flexShrink: 0 },
    },
  },
});

/** FactoOne animated industrial-blue gradient banner matching Aris-Factoone's WavyGradientHeader. */
const WavyGradientHeader: React.FC<WavyGradientHeaderProps> = ({
  title,
  subtitle,
  children,
  compact = false,
}) => {
  const theme = useTheme();
  const base = "#384152";
  const darkStop = darken(base, 0.35);
  const lightStop = lighten(base, 0.2);

  return (
    <Box
      sx={{
        position: "relative",
        background: `repeating-linear-gradient(
          90deg,
          ${darkStop} 0%,
          ${base} 15%,
          ${lightStop} 30%,
          ${base} 45%,
          ${darkStop} 60%,
          ${base} 75%,
          ${darkStop} 100%
        )`,
        backgroundSize: "200% 100%",
        animation: `${gradientMove} 5s linear infinite`,
        "@media (prefers-reduced-motion: reduce)": {
          animation: "none",
        },
        color: "#FFFFFF",
        borderRadius: "12px",
        overflow: "hidden",
        boxShadow: compact
          ? `0 2px 4px ${alpha(base, 0.1)}`
          : `0 4px 6px -1px ${alpha(base, 0.15)}, 0 10px 20px -2px ${alpha(base, 0.12)}, 0 0 40px -10px ${alpha(base, 0.2)}`,
        border: "1px solid rgba(255, 255, 255, 0.08)",
        px: compact ? { xs: 3, sm: 3.5 } : { xs: 3, sm: 4 },
        py: compact ? { xs: 2.5, sm: 2.75 } : { xs: 2.5, sm: 4 },
        minHeight: compact ? { xs: 0, sm: 80 } : { xs: 0, sm: 112 },
        mb: compact ? { xs: 2.5, sm: 3 } : 4,
        display: "flex",
        alignItems: "center",
      }}
    >
      {/* Mesh gradient overlay */}
      <Box
        sx={{
          position: "absolute",
          inset: 0,
          background:
            "radial-gradient(ellipse 80% 50% at 20% 40%, rgba(255,255,255,0.12) 0%, transparent 50%), radial-gradient(ellipse 60% 40% at 80% 60%, rgba(91,104,124,0.18) 0%, transparent 50%)",
          pointerEvents: "none",
        }}
      />

      {/* Top highlight hairline */}
      <Box
        sx={{
          position: "absolute",
          top: 0,
          left: 0,
          right: 0,
          height: 1,
          background:
            "linear-gradient(90deg, transparent 0%, rgba(255,255,255,0.35) 20%, rgba(255,255,255,0.45) 50%, rgba(255,255,255,0.35) 80%, transparent 100%)",
          pointerEvents: "none",
        }}
      />

      {/* Content */}
      <Box
        sx={{
          position: "relative",
          zIndex: 1,
          width: "100%",
          display: "flex",
          flexDirection: { xs: "column", sm: "row" },
          alignItems: { xs: "flex-start", sm: "center" },
          justifyContent: "space-between",
          gap: { xs: 2, sm: 3 },
        }}
      >
        <Box sx={{ display: "flex", flexDirection: "column", alignItems: "flex-start", gap: 0.75, minWidth: 0 }}>
          <Typography
            variant="h5"
            component="h1"
            sx={{
              color: "#FFFFFF !important",
              fontWeight: 600,
              letterSpacing: "-0.02em",
              fontSize: compact ? { xs: "1.1rem", sm: "1.3rem", md: "1.4rem" } : { xs: "1.15rem", sm: "1.4rem", md: "1.55rem" },
              textShadow: "0 1px 2px rgba(0,0,0,0.15)",
              lineHeight: 1.25,
            }}
          >
            {title}
          </Typography>
          {subtitle && (
            <Typography
              variant="body2"
              sx={{
                display: { xs: "none", sm: "block" },
                color: "rgba(255, 255, 255, 0.88) !important",
                fontWeight: 400,
                fontSize: { xs: "0.75rem", sm: "0.875rem" },
                textShadow: "0 1px 1px rgba(0,0,0,0.1)",
                maxWidth: 780,
                lineHeight: 1.35,
              }}
            >
              {subtitle}
            </Typography>
          )}
        </Box>

        {children && <Box sx={gradientActionsSx(theme)}>{children}</Box>}
      </Box>
    </Box>
  );
};

export default WavyGradientHeader;
