import React from "react";
import { Card, SxProps, Theme, Typography, Box } from "@mui/material";

interface ChartCardProps {
  children: React.ReactNode;
  title?: string;
  subtitle?: string;
  action?: React.ReactNode;
  height?: number | string;
  sx?: SxProps<Theme>;
  draggable?: boolean;
  noPadding?: boolean;
}

/** Exact FactoOne ChartCard: 16px radius, soft elevation shadow, hover lift, light/dark aware. */
const ChartCard: React.FC<ChartCardProps> = ({
  children,
  title,
  subtitle,
  action,
  height = "100%",
  sx,
  draggable = false,
  noPadding = false,
}) => {
  return (
    <Card
      sx={{
        background: "var(--mui-palette-background-paper)",
        height,
        display: "flex",
        flexDirection: "column",
        p: 0,
        borderRadius: "16px",
        boxShadow: "var(--fo-chart-shadow)",
        border: "1px solid var(--fo-card-border)",
        transition: "transform 0.2s ease, box-shadow 0.2s ease",
        overflow: "hidden",
        position: "relative",
        "&:hover": {
          transform: "translateY(-2px)",
          boxShadow: "var(--fo-chart-shadow-hover)",
        },
        "&:hover .drag-handle": {
          opacity: 1,
        },
        ...sx,
      }}
    >
      {draggable && (
        <Box
          className="drag-handle"
          sx={{
            position: "absolute",
            top: 8,
            left: "50%",
            transform: "translateX(-50%)",
            display: "flex",
            gap: "3px",
            p: "5px 10px",
            borderRadius: "10px",
            bgcolor: "var(--mui-palette-action-hover)",
            cursor: "grab",
            zIndex: 5,
            opacity: 0,
            transition: "opacity 0.2s ease, background-color 0.2s ease",
            "&:hover": { bgcolor: "var(--mui-palette-primary-lightOpacity)" },
            "&:active": { cursor: "grabbing" },
          }}
        >
          {[0, 1, 2].map((i) => (
            <Box key={i} sx={{ width: 4, height: 4, borderRadius: "50%", bgcolor: "var(--mui-palette-text-secondary)" }} />
          ))}
        </Box>
      )}

      {(title || action) && (
        <Box
          sx={{
            px: 4.5,
            pt: draggable ? 5 : 4,
            pb: noPadding ? 2.5 : 1.5,
            display: "flex",
            justifyContent: "space-between",
            alignItems: "flex-start",
            gap: 2,
            flexShrink: 0,
          }}
        >
          <Box sx={{ minWidth: 0 }}>
            {title && (
              <Typography variant="h6" sx={{ fontWeight: 700, fontSize: "1rem", lineHeight: 1.3, color: "var(--mui-palette-text-primary)" }}>
                {title}
              </Typography>
            )}
            {subtitle && (
              <Typography variant="body2" sx={{ display: "block", mt: 0.5, fontSize: "0.8125rem", color: "var(--mui-palette-text-secondary)", lineHeight: 1.35 }}>
                {subtitle}
              </Typography>
            )}
          </Box>
          {action && <Box sx={{ flexShrink: 0 }}>{action}</Box>}
        </Box>
      )}

      <Box
        sx={{
          flexGrow: 1,
          position: "relative",
          overflow: "hidden",
          p: noPadding ? 0 : title ? 4.5 : 0,
          pt: noPadding ? 0 : draggable && !title ? 5 : title ? 1.5 : 0,
        }}
      >
        {children}
      </Box>
    </Card>
  );
};

export default ChartCard;
