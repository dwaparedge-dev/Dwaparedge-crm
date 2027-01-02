"use client";

import React from "react";
import { Box, IconButton, Tooltip, ToggleButtonGroup, ToggleButton, useTheme, SxProps, Theme } from "@mui/material";
import ViewListRoundedIcon from "@mui/icons-material/ViewListRounded";
import ViewModuleRoundedIcon from "@mui/icons-material/ViewModuleRounded";
import ViewColumnRoundedIcon from "@mui/icons-material/ViewColumnRounded";
import RefreshRoundedIcon from "@mui/icons-material/RefreshRounded";

export interface TableToolbarProps {
  leftContent?: React.ReactNode;
  viewMode?: "list" | "card";
  onViewModeChange?: (mode: "list" | "card") => void;
  onCustomizeColumns?: () => void;
  onRefresh?: () => void;
  isRefreshing?: boolean;
  rightContent?: React.ReactNode;
  rightActions?: React.ReactNode;
  sx?: SxProps<Theme>;
  children?: React.ReactNode;
}

/** Exact FactoOne internal toolbar for table cards. */
export const TableToolbar: React.FC<TableToolbarProps> = ({
  leftContent,
  viewMode,
  onViewModeChange,
  onCustomizeColumns,
  onRefresh,
  isRefreshing = false,
  rightContent,
  rightActions,
  sx = {},
  children,
}) => {
  const effectiveRightContent = rightContent || rightActions;
  const theme = useTheme();
  const hasContent = Boolean(
    leftContent || children || effectiveRightContent || (viewMode && onViewModeChange) || onCustomizeColumns || onRefresh,
  );
  if (!hasContent) return null;

  return (
    <Box
      sx={{
        px: { xs: 2.5, sm: 3.5 },
        py: 2.5,
        borderBottom: "1px solid var(--fo-toolbar-border)",
        bgcolor: "var(--fo-toolbar-bg)",
        display: "flex",
        alignItems: "center",
        justifyContent: "space-between",
        flexWrap: "wrap",
        gap: { xs: 2, sm: 2.5 },
        boxSizing: "border-box",
        ...sx,
      }}
    >
      <Box
        sx={{
          display: "flex",
          alignItems: "center",
          gap: 1.5,
          flexWrap: "wrap",
          flex: { xs: "1 1 100%", md: "0 1 auto" },
          minWidth: 0,
        }}
      >
        {leftContent || children}
      </Box>

      <Box
        sx={{
          display: "flex",
          alignItems: "center",
          gap: 1.25,
          ml: "auto",
          flexWrap: "wrap",
          justifyContent: "flex-end",
          flex: { xs: "1 1 100%", sm: "0 1 auto" },
          minWidth: 0,
          [theme.breakpoints.down("sm")]: {
            "& .MuiIconButton-root": { width: 40, height: 40 },
          },
        }}
      >
        {effectiveRightContent}

        {viewMode && onViewModeChange && (
          <ToggleButtonGroup
            value={viewMode}
            exclusive
            onChange={(_, newMode) => newMode && onViewModeChange(newMode)}
            size="small"
            sx={{
              height: 36,
              p: "3px",
              gap: "3px",
              bgcolor: "var(--fo-track-bg)",
              border: "1px solid var(--fo-toolbar-border)",
              borderRadius: "9px",
              boxSizing: "border-box",
              "& .MuiToggleButtonGroup-grouped": {
                border: "none !important",
                borderRadius: "6px !important",
                height: "100%",
                minWidth: 32,
                px: 1.2,
                py: 0.3,
                color: "var(--mui-palette-text-secondary)",
                transition: "all 0.18s ease",
                "&.Mui-selected": {
                  bgcolor: "var(--mui-palette-background-paper) !important",
                  color: "var(--mui-palette-text-primary) !important",
                  boxShadow: "0 1px 3px rgba(0,0,0,0.1)",
                },
                "&:hover": {
                  bgcolor: "var(--mui-palette-action-hover)",
                },
              },
            }}
          >
            <ToggleButton value="list" aria-label="List View">
              <Tooltip title="List view">
                <ViewListRoundedIcon sx={{ fontSize: 18 }} />
              </Tooltip>
            </ToggleButton>
            <ToggleButton value="card" aria-label="Card View">
              <Tooltip title="Card view">
                <ViewModuleRoundedIcon sx={{ fontSize: 18 }} />
              </Tooltip>
            </ToggleButton>
          </ToggleButtonGroup>
        )}

        {onCustomizeColumns && (
          <Tooltip title="Customize Columns">
            <IconButton
              size="small"
              aria-label="Customize Columns"
              onClick={onCustomizeColumns}
              sx={{
                width: 36,
                height: 36,
                borderRadius: "9px",
                border: "1px solid var(--fo-toolbar-border)",
                bgcolor: "var(--mui-palette-background-paper)",
                color: "var(--mui-palette-text-secondary)",
                "&:hover": {
                  bgcolor: "var(--mui-palette-action-hover)",
                  color: "var(--mui-palette-text-primary)",
                },
              }}
            >
              <ViewColumnRoundedIcon sx={{ fontSize: 18 }} />
            </IconButton>
          </Tooltip>
        )}

        {onRefresh && (
          <Tooltip title="Refresh data">
            <span style={{ display: "inline-flex" }}>
              <IconButton
                size="small"
                aria-label="Refresh data"
                onClick={onRefresh}
                disabled={isRefreshing}
                sx={{
                  width: 36,
                  height: 36,
                  borderRadius: "9px",
                  border: "1px solid var(--fo-toolbar-border)",
                  bgcolor: "var(--mui-palette-background-paper)",
                  color: "var(--mui-palette-text-secondary)",
                  "&:hover": {
                    bgcolor: "var(--mui-palette-action-hover)",
                    color: "var(--mui-palette-text-primary)",
                  },
                  ...(isRefreshing && {
                    animation: "spin 1s linear infinite",
                    "@keyframes spin": {
                      "0%": { transform: "rotate(0deg)" },
                      "100%": { transform: "rotate(360deg)" },
                    },
                  }),
                }}
              >
                <RefreshRoundedIcon sx={{ fontSize: 18 }} />
              </IconButton>
            </span>
          </Tooltip>
        )}
      </Box>
    </Box>
  );
};

export default TableToolbar;
