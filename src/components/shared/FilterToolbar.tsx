"use client";

import React from "react";
import { Box, Card, useTheme, SxProps, Theme } from "@mui/material";

export interface FilterToolbarProps {
  leftFilters?: React.ReactNode;
  search?: React.ReactNode;
  rightActions?: React.ReactNode;
  children?: React.ReactNode;
  sx?: SxProps<Theme>;
}

/**
 * Standardized Filter Toolbar matching FactoOne (Aris-Factoone):
 * 12px border radius, elevated surface, 38px controls, mobile-responsive layout.
 */
export const FilterToolbar: React.FC<FilterToolbarProps> = ({
  leftFilters,
  search,
  rightActions,
  children,
  sx = {},
}) => {
  const theme = useTheme();

  return (
    <Card
      elevation={0}
      sx={{
        p: { xs: 2.5, sm: 3 },
        borderRadius: "12px",
        bgcolor: "var(--mui-palette-background-paper)",
        border: "1px solid var(--fo-card-border)",
        boxShadow: "var(--fo-card-shadow)",
        display: "flex",
        alignItems: "center",
        flexWrap: "wrap",
        gap: { xs: 2, md: 2.5 },
        "& .MuiInputBase-root": {
          minHeight: 38,
          fontSize: { xs: "16px", sm: "0.8125rem" },
        },
        "& .MuiButton-root": {
          minHeight: 38,
          textTransform: "none",
          fontWeight: 600,
        },
        ...sx,
      }}
    >
      {children ? (
        children
      ) : (
        <>
          {leftFilters && (
            <Box
              sx={{
                display: "flex",
                alignItems: "center",
                gap: 1.5,
                flexWrap: "wrap",
                order: { xs: 2, md: 1 },
                width: { xs: "100%", md: "auto" },
                flex: { xs: "1 1 100%", md: "0 1 auto" },
                [theme.breakpoints.down("sm")]: {
                  display: "grid",
                  gridTemplateColumns: "repeat(2, minmax(0, 1fr))",
                  gap: 2,
                  "& > *": { minWidth: "0 !important", maxWidth: "100%" },
                  "& > :only-child, & > .MuiChip-root, & > :last-child:nth-child(odd)": { gridColumn: "1 / -1" },
                  "& > .MuiChip-root": { justifySelf: "start" },
                },
              }}
            >
              {leftFilters}
            </Box>
          )}

          <Box sx={{ flexGrow: 1, display: { xs: "none", md: "block" }, order: 2 }} />

          <Box
            sx={{
              display: "flex",
              alignItems: "center",
              gap: 1.5,
              order: { xs: 1, md: 3 },
              width: { xs: "100%", md: "auto" },
              flex: { xs: "1 1 100%", md: "0 1 auto" },
              justifyContent: { xs: "stretch", md: "flex-end" },
            }}
          >
            {search}
            {rightActions}
          </Box>
        </>
      )}
    </Card>
  );
};

export default FilterToolbar;
