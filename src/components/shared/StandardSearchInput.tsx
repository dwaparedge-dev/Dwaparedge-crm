"use client";

import React from "react";
import { TextField, InputAdornment, IconButton, Tooltip, SxProps, Theme } from "@mui/material";
import SearchRoundedIcon from "@mui/icons-material/SearchRounded";
import CloseRoundedIcon from "@mui/icons-material/CloseRounded";

export interface StandardSearchInputProps {
  value: string;
  onChange: (value: string) => void;
  onClear?: () => void;
  placeholder?: string;
  minWidth?: any;
  fullWidth?: boolean;
  disabled?: boolean;
  autoFocus?: boolean;
  clearTooltip?: string;
  sx?: SxProps<Theme>;
}

/** Exact FactoOne glassmorphic inset search input with 38px height and 10px rounded corners. */
export const StandardSearchInput: React.FC<StandardSearchInputProps> = ({
  value,
  onChange,
  onClear,
  placeholder = "Search...",
  minWidth = { xs: "100%", sm: 240, md: 300 },
  fullWidth = false,
  disabled = false,
  autoFocus = false,
  clearTooltip = "Clear search",
  sx = {},
}) => {
  const handleClear = () => {
    onChange("");
    onClear?.();
  };

  return (
    <TextField
      size="small"
      value={value || ""}
      onChange={(e) => onChange(e.target.value)}
      placeholder={placeholder}
      disabled={disabled}
      autoFocus={autoFocus}
      fullWidth={fullWidth}
      slotProps={{
        input: {
          startAdornment: (
            <InputAdornment position="start" sx={{ mr: 0.75 }}>
              <SearchRoundedIcon sx={{ color: "var(--mui-palette-text-secondary)", fontSize: 19 }} />
            </InputAdornment>
          ),
          endAdornment: Boolean(value) && !disabled ? (
            <InputAdornment position="end">
              <Tooltip title={clearTooltip}>
                <IconButton
                  aria-label={clearTooltip}
                  size="small"
                  onClick={handleClear}
                  sx={{
                    p: 0.35,
                    color: "var(--mui-palette-text-secondary)",
                    "&:hover": {
                      color: "var(--mui-palette-text-primary)",
                      bgcolor: "var(--mui-palette-action-hover)",
                    },
                  }}
                >
                  <CloseRoundedIcon sx={{ fontSize: 16 }} />
                </IconButton>
              </Tooltip>
            </InputAdornment>
          ) : null,
        },
      }}
      sx={{
        minWidth: fullWidth ? "100%" : minWidth,
        "& .MuiOutlinedInput-root": {
          minHeight: 38,
          borderRadius: "10px",
          fontSize: { xs: "16px", sm: "0.8125rem" },
          backdropFilter: "blur(10px)",
          bgcolor: "var(--mui-palette-background-paper)",
          border: "1.5px solid var(--fo-input-border)",
          boxShadow: "inset 0 1px 2px rgba(15, 23, 42, 0.04)",
          transition: "all 0.2s ease",
          "& fieldset": { border: "none" },
          "&:hover": {
            borderColor: "var(--mui-palette-text-secondary)",
          },
          "&.Mui-focused": {
            borderColor: "var(--mui-palette-primary-main)",
            boxShadow: "0 0 0 3px var(--mui-palette-primary-lightOpacity), inset 0 1px 2px rgba(0, 0, 0, 0.02)",
          },
        },
        ...sx,
      }}
    />
  );
};

export default StandardSearchInput;
