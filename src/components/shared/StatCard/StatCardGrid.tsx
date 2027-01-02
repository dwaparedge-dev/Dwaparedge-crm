"use client";

import React from "react";
import { Box, SxProps, Theme, useTheme } from "@mui/material";

export interface StatCardGridProps {
  children: React.ReactNode;
  columns?: number | { xs?: number; sm?: number; md?: number; lg?: number; xl?: number };
  gap?: number | { xs?: number; sm?: number; md?: number; lg?: number; xl?: number };
  sx?: SxProps<Theme>;
}

/** Unified responsive grid layout wrapper for StatCards matching FactoOne. */
export const StatCardGrid: React.FC<StatCardGridProps> = ({
  children,
  columns,
  gap = { xs: 1.5, sm: 2, md: 2.5 },
  sx,
}) => {
  const theme = useTheme();
  const validChildren = React.Children.toArray(children).filter(Boolean);
  const childCount = validChildren.length;

  const xsCols = typeof columns === "number" ? columns : columns?.xs ?? 2;
  const smCols = typeof columns === "number" ? columns : columns?.sm ?? Math.min(childCount, 3);
  const mdCols = typeof columns === "number" ? columns : columns?.md ?? Math.min(childCount, 7);
  const lgCols = typeof columns === "object" && columns?.lg ? columns.lg : undefined;
  const xlCols = typeof columns === "object" && columns?.xl ? columns.xl : undefined;

  return (
    <Box
      sx={{
        display: "grid",
        gridTemplateColumns: {
          xs: `repeat(${xsCols}, minmax(0, 1fr))`,
          sm: `repeat(${smCols}, minmax(0, 1fr))`,
          md: `repeat(${mdCols}, minmax(0, 1fr))`,
          ...(lgCols ? { lg: `repeat(${lgCols}, minmax(0, 1fr))` } : {}),
          ...(xlCols ? { xl: `repeat(${xlCols}, minmax(0, 1fr))` } : {}),
        },
        gap,
        "& > .MuiCard-root": { height: "auto" },
        ...(xsCols === 2
          ? { [theme.breakpoints.down("sm")]: { "& > :last-child:nth-child(odd)": { gridColumn: "1 / -1" } } }
          : {}),
        ...sx,
      }}
    >
      {children}
    </Box>
  );
};

export default StatCardGrid;
