"use client";

import React from "react";
import { Card, Box, Typography, Tooltip, Skeleton } from "@mui/material";
import { useTheme, alpha } from "@mui/material/styles";

// FactoOne accent color gradient presets
export const ACCENT_INDIGO = "linear-gradient(135deg, #667eea 0%, #764ba2 100%)";
export const ACCENT_EMERALD = "linear-gradient(135deg, #11998e 0%, #38ef7d 100%)";
export const ACCENT_CORAL = "linear-gradient(135deg, #f5576c 0%, #ff6b6b 100%)";
export const ACCENT_AMBER = "linear-gradient(135deg, #f6d365 0%, #fda085 100%)";
export const ACCENT_CYAN = "linear-gradient(135deg, #4facfe 0%, #00f2fe 100%)";
export const ACCENT_VIOLET = "linear-gradient(135deg, #a18cd1 0%, #fbc2eb 100%)";
export const ACCENT_OCEAN = "linear-gradient(135deg, #2193b0 0%, #6dd5ed 100%)";
export const ACCENT_SUNSET = "linear-gradient(135deg, #ee9ca7 0%, #ffdde1 100%)";
export const ACCENT_ORANGE = "linear-gradient(135deg, #FF9966 0%, #FF5E62 100%)";
export const ACCENT_PURPLE = "linear-gradient(135deg, #a78bfa 0%, #7c3aed 100%)";

export interface StatCardProps {
  value: string | number;
  label?: string;
  title?: string;
  icon: React.ReactNode | React.ElementType;
  accentColor?: string;
  tooltip?: string;
  onClick?: () => void;
  isLoading?: boolean;
  valueColor?: string;
  iconColor?: string;
  subtitle?: string;
  isSelected?: boolean;
  isDimmed?: boolean;
  activeBadge?: string;
}

/**
 * Exact FactoOne StatCard: 4px top gradient bar, elevated rounded card,
 * tinted rounded icon box, hover lift, and deep-slate hero inversion when selected.
 */
export function StatCard({
  value,
  label,
  title,
  icon,
  accentColor = ACCENT_INDIGO,
  tooltip,
  onClick,
  isLoading = false,
  valueColor,
  iconColor,
  subtitle,
  isSelected = false,
  isDimmed = false,
  activeBadge,
}: StatCardProps) {
  const theme = useTheme();
  const resolvedIconColor = iconColor || "#384152";

  const cardContent = (
    <Card
      onClick={onClick}
      sx={{
        position: "relative",
        overflow: "hidden",
        background: isSelected
          ? "linear-gradient(145deg, #0f172a 0%, #1e293b 100%) !important"
          : "var(--mui-palette-background-paper)",
        p: { xs: 2.5, sm: 3, md: 3.5 },
        borderRadius: { xs: "12px", sm: "14px" },
        height: "100%",
        boxSizing: "border-box",
        boxShadow: isSelected
          ? `0 16px 36px -4px rgba(15, 23, 42, 0.5), 0 0 24px -2px ${alpha(resolvedIconColor, 0.45)}`
          : "var(--fo-card-shadow)",
        border: isSelected
          ? `1.5px solid ${alpha(resolvedIconColor, 0.85)}`
          : "1px solid var(--fo-card-border)",
        transform: isSelected ? "translateY(-4px)" : "none",
        opacity: isDimmed ? 0.55 : 1,
        filter: isDimmed ? "grayscale(20%)" : "none",
        transition: "all 0.3s cubic-bezier(0.4, 0, 0.2, 1)",
        cursor: onClick ? "pointer" : "default",

        "&::before": {
          content: '""',
          position: "absolute",
          top: 0,
          left: 0,
          right: 0,
          height: { xs: 3, sm: isSelected ? 5 : 4 },
          background: accentColor,
          borderTopLeftRadius: "inherit",
          borderTopRightRadius: "inherit",
          boxShadow: isSelected ? `0 2px 12px ${alpha(resolvedIconColor, 0.7)}` : "none",
        },

        ...(onClick && {
          WebkitTapHighlightColor: "transparent",
          touchAction: "manipulation",
          "&:hover": {
            opacity: 1,
            filter: "none",
            transform: isSelected ? "translateY(-5px)" : "translateY(-3px)",
            boxShadow: isSelected
              ? `0 20px 42px -4px rgba(15, 23, 42, 0.6), 0 0 32px 0px ${alpha(resolvedIconColor, 0.6)}`
              : "var(--fo-card-shadow-hover)",
          },
          "&:active": {
            transform: "scale(0.985)",
            transitionDuration: "80ms",
          },
        }),
      }}
    >
      {isSelected && (
        <Box
          sx={{
            position: "absolute",
            top: { xs: 6, md: 10 },
            right: { xs: 8, md: 12 },
            px: { xs: 1, md: 1.5 },
            py: { xs: 0.2, md: 0.35 },
            borderRadius: "999px",
            fontSize: "0.625rem",
            fontWeight: 700,
            letterSpacing: "0.05em",
            textTransform: "uppercase",
            backgroundColor: "rgba(255, 255, 255, 0.12)",
            color: "#FFFFFF",
            border: `1px solid ${alpha(resolvedIconColor, 0.6)}`,
            backdropFilter: "blur(10px)",
            display: { xs: "none", sm: "flex" },
            alignItems: "center",
            gap: 0.75,
            zIndex: 2,
          }}
        >
          <Box
            sx={{
              width: 6,
              height: 6,
              borderRadius: "50%",
              backgroundColor: resolvedIconColor,
              boxShadow: `0 0 8px ${resolvedIconColor}`,
            }}
          />
          {activeBadge && !activeBadge.includes(".") ? activeBadge : "Active"}
        </Box>
      )}

      <Box sx={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: 2 }}>
        <Box sx={{ minWidth: 0, flex: 1 }}>
          {isLoading ? (
            <>
              <Skeleton variant="text" width={90} height={18} sx={{ mb: 0.75 }} />
              <Skeleton variant="text" width={64} height={32} />
            </>
          ) : (
            <>
              <Typography
                variant="body2"
                sx={{
                  color: isSelected ? "#FFFFFF !important" : "var(--mui-palette-text-secondary)",
                  fontWeight: 700,
                  fontSize: { xs: "0.7rem", sm: "0.8rem", md: "0.84rem" },
                  letterSpacing: "0.01em",
                  lineHeight: 1.3,
                  mb: { xs: 0.5, sm: 0.75 },
                  overflow: "hidden",
                  textOverflow: "ellipsis",
                  display: "-webkit-box",
                  WebkitBoxOrient: "vertical",
                  WebkitLineClamp: { xs: 2, sm: 1 },
                }}
              >
                {label || title}
              </Typography>
              <Typography
                variant="h4"
                sx={{
                  fontWeight: 800,
                  color: isSelected ? "#FFFFFF !important" : (valueColor || "var(--mui-palette-text-primary)"),
                  lineHeight: 1.2,
                  fontVariantNumeric: "tabular-nums",
                  fontSize: {
                    xs: String(value).length > 12 ? "0.9rem" : String(value).length > 8 ? "1rem" : "1.2rem",
                    sm: String(value).length > 14 ? "1.1rem" : String(value).length > 10 ? "1.3rem" : "1.45rem",
                    md: String(value).length > 14 ? "1.2rem" : String(value).length > 10 ? "1.4rem" : "1.65rem",
                  },
                  whiteSpace: "nowrap",
                  overflow: "hidden",
                  textOverflow: "ellipsis",
                }}
              >
                {value}
              </Typography>
              {subtitle && !isLoading && (
                <Typography
                  variant="caption"
                  sx={{
                    color: isSelected ? "rgba(255, 255, 255, 0.65) !important" : "var(--mui-palette-text-disabled)",
                    display: "block",
                    mt: 0.5,
                    fontSize: { xs: "0.68rem", md: "0.74rem" },
                  }}
                >
                  {subtitle}
                </Typography>
              )}
            </>
          )}
        </Box>

        <Box
          sx={{
            width: { xs: 32, sm: 42, md: 48 },
            height: { xs: 32, sm: 42, md: 48 },
            borderRadius: { xs: "9px", sm: "12px", md: "15px" },
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            flexShrink: 0,
            backgroundColor: isSelected
              ? alpha(resolvedIconColor, 0.25)
              : "var(--mui-palette-primary-lighterOpacity)",
            color: isSelected ? "#FFFFFF" : (iconColor || "var(--mui-palette-primary-main)"),
            border: isSelected ? `1px solid ${alpha(resolvedIconColor, 0.55)}` : "none",
            boxShadow: isSelected ? `0 0 16px ${alpha(resolvedIconColor, 0.4)}` : "none",
            transition: "all 0.3s ease",
            "& .MuiSvgIcon-root": {
              fontSize: { xs: 18, sm: 23, md: 26 },
            },
            [theme.breakpoints.down("sm")]: { "& > svg": { fontSize: "18px !important" } },
          }}
        >
          {React.isValidElement(icon) ? icon : React.createElement(icon as React.ElementType)}
        </Box>
      </Box>
    </Card>
  );

  if (tooltip) {
    return (
      <Tooltip title={tooltip} arrow placement="top">
        {cardContent}
      </Tooltip>
    );
  }

  return cardContent;
}

export default StatCard;
