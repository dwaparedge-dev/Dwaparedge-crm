"use client";

import React from "react";
import { Box, Typography, SxProps, Theme } from "@mui/material";

export interface SegmentedTabItem {
  value: string | number;
  label: string;
  count?: number | string;
  icon?: React.ReactNode;
  disabled?: boolean;
}

export interface SegmentedTabsProps {
  tabs: SegmentedTabItem[];
  activeTab: string | number;
  onChange: (value: any) => void;
  size?: "small" | "medium";
  fullWidth?: boolean;
  sx?: SxProps<Theme>;
}

/** Exact FactoOne joined segmented tabs control with pill badges and light/dark adaptation. */
export const SegmentedTabs: React.FC<SegmentedTabsProps> = ({
  tabs,
  activeTab,
  onChange,
  size = "medium",
  fullWidth = false,
  sx = {},
}) => {
  const containerHeight = size === "small" ? 36 : 42;
  const badgeHeight = size === "small" ? 18 : 20;
  const fontSize = size === "small" ? "0.78rem" : "0.84rem";
  const pxPadding = size === "small" ? 2.5 : 3.5;

  return (
    <Box
      sx={{
        display: fullWidth ? "flex" : "inline-flex",
        alignItems: "center",
        height: containerHeight,
        borderRadius: "10px",
        border: "1px solid var(--fo-toolbar-border)",
        bgcolor: "var(--mui-palette-background-paper)",
        boxShadow: "0 1px 3px rgba(0, 0, 0, 0.03)",
        overflow: "hidden",
        p: "3px",
        gap: "2px",
        boxSizing: "border-box",
        maxWidth: "100%",
        overflowX: "auto",
        scrollbarWidth: "none",
        "&::-webkit-scrollbar": { display: "none" },
        ...sx,
      }}
    >
      {tabs.map((tab) => {
        const isSelected = String(tab.value) === String(activeTab);

        return (
          <Box
            key={String(tab.value)}
            onClick={() => !tab.disabled && onChange(tab.value)}
            role="tab"
            aria-selected={isSelected}
            tabIndex={tab.disabled ? -1 : 0}
            onKeyDown={(e) => {
              if ((e.key === "Enter" || e.key === " ") && !tab.disabled) {
                e.preventDefault();
                onChange(tab.value);
              }
            }}
            sx={{
              display: "inline-flex",
              alignItems: "center",
              justifyContent: "center",
              height: "100%",
              px: pxPadding,
              borderRadius: "7px",
              cursor: tab.disabled ? "not-allowed" : "pointer",
              opacity: tab.disabled ? 0.5 : 1,
              userSelect: "none",
              whiteSpace: "nowrap",
              flexShrink: 0,
              transition: "all 0.18s cubic-bezier(0.4, 0, 0.2, 1)",
              flex: fullWidth ? 1 : "initial",
              bgcolor: isSelected ? "var(--mui-palette-action-selected)" : "transparent",
              color: isSelected ? "var(--mui-palette-text-primary)" : "var(--mui-palette-text-secondary)",
              "&:hover": {
                bgcolor: isSelected ? "var(--mui-palette-action-focus)" : "var(--mui-palette-action-hover)",
                color: "var(--mui-palette-text-primary)",
              },
            }}
          >
            {tab.icon && (
              <Box component="span" sx={{ display: "inline-flex", mr: 1, fontSize: 18, color: "inherit" }}>
                {tab.icon}
              </Box>
            )}

            <Typography
              variant="body2"
              sx={{
                fontSize: { xs: "0.75rem", sm: fontSize },
                fontWeight: isSelected ? 700 : 600,
                letterSpacing: "-0.01em",
                color: "inherit",
              }}
            >
              {tab.label}
            </Typography>

            {tab.count !== undefined && tab.count !== null && (
              <Box
                component="span"
                sx={{
                  ml: 1.25,
                  display: "inline-flex",
                  alignItems: "center",
                  justifyContent: "center",
                  minWidth: badgeHeight,
                  height: badgeHeight,
                  px: 1.25,
                  borderRadius: "999px",
                  fontSize: "0.7rem",
                  fontWeight: isSelected ? 800 : 700,
                  lineHeight: 1,
                  bgcolor: isSelected ? "var(--mui-palette-action-focus)" : "var(--fo-track-bg)",
                  color: isSelected ? "var(--mui-palette-text-primary)" : "var(--mui-palette-text-secondary)",
                  transition: "all 0.18s ease",
                }}
              >
                {tab.count}
              </Box>
            )}
          </Box>
        );
      })}
    </Box>
  );
};

export default SegmentedTabs;
