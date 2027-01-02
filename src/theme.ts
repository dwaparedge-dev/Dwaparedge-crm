"use client";
import { createTheme, type Shadows } from "@mui/material/styles";

// FactoOne (Aris-Factoone) design system transferred to DwaparEdge CRM:
// Industrial blue primary (#384152), slate-grey canvas (#F7F7F9), crisp white elevated cards,
// Inter typography, 10px base radius, custom shadow scale, and full light + dark color schemes.

const PRIMARY = { main: "#384152", light: "#5B687C", dark: "#242B37", contrastText: "#FFFFFF" };
const SECONDARY = { main: "#6D788D", light: "#8A93A4", dark: "#626C7F", contrastText: "#FFFFFF" };

// Comma-separated rgba values on purpose: @mui/x-data-grid parses palette colours and can choke on space-separated syntax.
const lightInk = (a: number) => `rgba(38, 43, 67, ${a})`;
const darkInk = (a: number) => `rgba(234, 234, 255, ${a})`;

const shadows = (mode: "light" | "dark"): Shadows => {
  const c = mode === "light" ? "38 43 67" : "16 17 33";
  return [
    "none",
    `0px 2px 1px -1px rgb(${c} / 0.2),0px 1px 1px 0px rgb(${c} / 0.14),0px 1px 3px 0px rgb(${c} / 0.12)`,
    `0px 3px 1px -2px rgb(${c} / 0.2),0px 2px 2px 0px rgb(${c} / 0.14),0px 1px 5px 0px rgb(${c} / 0.12)`,
    `0px 3px 3px -2px rgb(${c} / 0.2),0px 3px 4px 0px rgb(${c} / 0.14),0px 1px 8px 0px rgb(${c} / 0.12)`,
    `0px 2px 4px -1px rgb(${c} / 0.2),0px 4px 5px 0px rgb(${c} / 0.14),0px 1px 10px 0px rgb(${c} / 0.12)`,
    `0px 3px 5px -1px rgb(${c} / 0.2),0px 5px 8px 0px rgb(${c} / 0.14),0px 1px 14px 0px rgb(${c} / 0.12)`,
    `0px 3px 5px -1px rgb(${c} / 0.2),0px 6px 10px 0px rgb(${c} / 0.14),0px 1px 18px 0px rgb(${c} / 0.12)`,
    `0px 4px 5px -2px rgb(${c} / 0.2),0px 7px 10px 1px rgb(${c} / 0.14),0px 2px 16px 1px rgb(${c} / 0.12)`,
    `0px 5px 5px -3px rgb(${c} / 0.2),0px 8px 10px 1px rgb(${c} / 0.14),0px 3px 14px 2px rgb(${c} / 0.12)`,
    `0px 5px 6px -3px rgb(${c} / 0.2),0px 9px 12px 1px rgb(${c} / 0.14),0px 3px 16px 2px rgb(${c} / 0.12)`,
    `0px 6px 6px -3px rgb(${c} / 0.2),0px 10px 14px 1px rgb(${c} / 0.14),0px 4px 18px 3px rgb(${c} / 0.12)`,
    `0px 6px 7px -4px rgb(${c} / 0.2),0px 11px 15px 1px rgb(${c} / 0.14),0px 4px 20px 3px rgb(${c} / 0.12)`,
    `0px 7px 8px -4px rgb(${c} / 0.2),0px 12px 17px 2px rgb(${c} / 0.14),0px 5px 22px 4px rgb(${c} / 0.12)`,
    `0px 7px 8px -4px rgb(${c} / 0.2),0px 13px 19px 2px rgb(${c} / 0.14),0px 5px 24px 4px rgb(${c} / 0.12)`,
    `0px 7px 9px -4px rgb(${c} / 0.2),0px 14px 21px 2px rgb(${c} / 0.14),0px 5px 26px 4px rgb(${c} / 0.12)`,
    `0px 8px 9px -5px rgb(${c} / 0.2),0px 15px 22px 2px rgb(${c} / 0.14),0px 6px 28px 5px rgb(${c} / 0.12)`,
    `0px 8px 10px -5px rgb(${c} / 0.2),0px 16px 24px 2px rgb(${c} / 0.14),0px 6px 30px 5px rgb(${c} / 0.12)`,
    `0px 8px 11px -5px rgb(${c} / 0.2),0px 17px 26px 2px rgb(${c} / 0.14),0px 6px 32px 5px rgb(${c} / 0.12)`,
    `0px 9px 11px -5px rgb(${c} / 0.2),0px 18px 28px 2px rgb(${c} / 0.14),0px 7px 34px 6px rgb(${c} / 0.12)`,
    `0px 9px 12px -6px rgb(${c} / 0.2),0px 19px 29px 2px rgb(${c} / 0.14),0px 7px 36px 6px rgb(${c} / 0.12)`,
    `0px 10px 13px -6px rgb(${c} / 0.2),0px 20px 31px 3px rgb(${c} / 0.14),0px 8px 38px 7px rgb(${c} / 0.12)`,
    `0px 10px 13px -6px rgb(${c} / 0.2),0px 21px 33px 3px rgb(${c} / 0.14),0px 8px 40px 7px rgb(${c} / 0.12)`,
    `0px 10px 14px -6px rgb(${c} / 0.2),0px 22px 35px 3px rgb(${c} / 0.14),0px 8px 42px 7px rgb(${c} / 0.12)`,
    `0px 11px 14px -7px rgb(${c} / 0.2),0px 23px 36px 3px rgb(${c} / 0.14),0px 9px 44px 8px rgb(${c} / 0.12)`,
    `0px 11px 15px -7px rgb(${c} / 0.2),0px 24px 38px 3px rgb(${c} / 0.14),0px 9px 46px 8px rgb(${c} / 0.12)`,
  ];
};

const iconButtonSizeStyles = (size?: string) => ({
  "& > *:nth-of-type(1)": {
    fontSize: size === "small" ? "14px" : size === "medium" ? "16px" : "20px",
  },
});

export const theme = createTheme({
  cssVariables: {
    colorSchemeSelector: "data",
  },
  defaultColorScheme: "light",
  colorSchemes: {
    light: {
      palette: {
        primary: { ...PRIMARY },
        secondary: { ...SECONDARY },
        error: { main: "#DC2626", light: "#EF4444", dark: "#B91C1C", contrastText: "#FFFFFF" },
        warning: { main: "#D78C40", light: "#DB9543", dark: "#E67414", contrastText: "#FFFFFF" },
        info: { main: "#3A4BCA", light: "#6171F1", dark: "#2B37A1", contrastText: "#FFFFFF" },
        success: { main: "#059669", light: "#10B981", dark: "#047857", contrastText: "#FFFFFF" },
        text: {
          primary: lightInk(0.9),
          secondary: lightInk(0.7),
          disabled: lightInk(0.4),
        },
        divider: lightInk(0.12),
        background: {
          default: "#F7F7F9",
          paper: "#FFFFFF",
        },
        action: {
          active: lightInk(0.6),
          hover: lightInk(0.06),
          selected: lightInk(0.08),
          disabled: lightInk(0.3),
          disabledBackground: lightInk(0.16),
          focus: lightInk(0.1),
          focusOpacity: 0.1,
        },
        Alert: {
          errorColor: "#DC2626",
          warningColor: "#D78C40",
          infoColor: "#3A4BCA",
          successColor: "#059669",
          errorStandardBg: "rgba(220, 38, 38, 0.12)",
          warningStandardBg: "rgba(215, 140, 64, 0.12)",
          infoStandardBg: "rgba(58, 75, 202, 0.12)",
          successStandardBg: "rgba(5, 150, 105, 0.12)",
          errorFilledColor: "#FFFFFF",
          warningFilledColor: "#FFFFFF",
          infoFilledColor: "#FFFFFF",
          successFilledColor: "#FFFFFF",
          errorFilledBg: "#DC2626",
          warningFilledBg: "#D78C40",
          infoFilledBg: "#3A4BCA",
          successFilledBg: "#059669",
        },
        Avatar: { defaultBg: "#F0EFF0" },
        Chip: { defaultBorder: lightInk(0.12) },
        FilledInput: {
          bg: lightInk(0.06),
          hoverBg: lightInk(0.08),
          disabledBg: lightInk(0.06),
        },
        LinearProgress: {
          primaryBg: "rgba(56, 65, 82, 0.16)",
          secondaryBg: "rgba(109, 120, 141, 0.16)",
          errorBg: "rgba(220, 38, 38, 0.16)",
          warningBg: "rgba(215, 140, 64, 0.16)",
          infoBg: "rgba(58, 75, 202, 0.16)",
          successBg: "rgba(5, 150, 105, 0.16)",
        },
        SnackbarContent: { bg: "#282A42", color: "#FFFFFF" },
        Tooltip: { bg: "#282A42" },
        TableCell: { border: lightInk(0.12) },
      },
    },
    dark: {
      palette: {
        primary: { main: "#5B687C", light: "#7C889C", dark: "#384152", contrastText: "#FFFFFF" },
        secondary: { ...SECONDARY },
        error: { main: "#EF4444", light: "#F87171", dark: "#B91C1C", contrastText: "#FFFFFF" },
        warning: { main: "#DB9543", light: "#E5A85C", dark: "#E49C53", contrastText: "#FFFFFF" },
        info: { main: "#6171F1", light: "#7E8BF5", dark: "#4857C7", contrastText: "#FFFFFF" },
        success: { main: "#10B981", light: "#34D399", dark: "#059669", contrastText: "#FFFFFF" },
        text: {
          primary: darkInk(0.9),
          secondary: darkInk(0.7),
          disabled: darkInk(0.4),
        },
        divider: darkInk(0.12),
        background: {
          default: "#282A42",
          paper: "#30334E",
        },
        action: {
          active: darkInk(0.6),
          hover: darkInk(0.06),
          selected: darkInk(0.08),
          disabled: darkInk(0.3),
          disabledBackground: darkInk(0.16),
          focus: darkInk(0.1),
          focusOpacity: 0.1,
        },
        Alert: {
          errorColor: "#EF4444",
          warningColor: "#DB9543",
          infoColor: "#6171F1",
          successColor: "#10B981",
          errorStandardBg: "rgba(239, 68, 68, 0.16)",
          warningStandardBg: "rgba(219, 149, 67, 0.16)",
          infoStandardBg: "rgba(97, 113, 241, 0.16)",
          successStandardBg: "rgba(16, 185, 129, 0.16)",
          errorFilledColor: "#FFFFFF",
          warningFilledColor: "#FFFFFF",
          infoFilledColor: "#FFFFFF",
          successFilledColor: "#FFFFFF",
          errorFilledBg: "#EF4444",
          warningFilledBg: "#DB9543",
          infoFilledBg: "#6171F1",
          successFilledBg: "#10B981",
        },
        Avatar: { defaultBg: "#383B55" },
        Chip: { defaultBorder: darkInk(0.12) },
        FilledInput: {
          bg: darkInk(0.06),
          hoverBg: darkInk(0.08),
          disabledBg: darkInk(0.06),
        },
        LinearProgress: {
          primaryBg: "rgba(91, 104, 124, 0.24)",
          secondaryBg: "rgba(109, 120, 141, 0.24)",
          errorBg: "rgba(239, 68, 68, 0.24)",
          warningBg: "rgba(219, 149, 67, 0.24)",
          infoBg: "rgba(97, 113, 241, 0.24)",
          successBg: "rgba(16, 185, 129, 0.24)",
        },
        SnackbarContent: { bg: "#F5F5F5", color: "#30334E" },
        Tooltip: { bg: "#F5F5F5" },
        TableCell: { border: darkInk(0.12) },
      },
    },
  },
  shape: { borderRadius: 10 },
  spacing: (factor: number) => `${0.25 * factor}rem`,
  shadows: shadows("light"),
  typography: {
    fontFamily: 'var(--font-inter), "Inter", -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, "Helvetica Neue", Arial, sans-serif',
    fontSize: 13.125,
    h1: { fontSize: "2.875rem", fontWeight: 500, lineHeight: 1.478261 },
    h2: { fontSize: "2.375rem", fontWeight: 500, lineHeight: 1.47368421 },
    h3: { fontSize: "1.75rem", fontWeight: 500, lineHeight: 1.5 },
    h4: { fontSize: "1.5rem", fontWeight: 500, lineHeight: 1.58334 },
    h5: { fontSize: "1.125rem", fontWeight: 500, lineHeight: 1.5556 },
    h6: { fontSize: "0.9375rem", fontWeight: 500, lineHeight: 1.46667 },
    subtitle1: { fontSize: "0.9375rem", lineHeight: 1.46667 },
    subtitle2: { fontSize: "0.8125rem", fontWeight: 400, lineHeight: 1.53846154 },
    body1: { fontSize: "0.9375rem", lineHeight: 1.46667 },
    body2: { fontSize: "0.8125rem", lineHeight: 1.53846154 },
    button: { fontSize: "0.9375rem", lineHeight: 1.46667, textTransform: "none", fontWeight: 500 },
    caption: { fontSize: "0.8125rem", lineHeight: 1.38462, letterSpacing: "0.4px" },
    overline: { fontSize: "0.75rem", lineHeight: 1.16667, letterSpacing: "0.8px" },
  },
  components: {
    MuiButtonBase: {
      defaultProps: { disableRipple: false },
    },
    MuiButton: {
      styleOverrides: {
        root: ({ theme, ownerState }) => ({
          borderRadius: "var(--mui-shape-customBorderRadius-lg, 8px)",
          textTransform: "none",
          fontWeight: 500,
          "&.Mui-disabled": { opacity: 0.45 },
          ...(ownerState.variant === "text"
            ? {
                ...(ownerState.size === "small" && { padding: theme.spacing(2, 2.25) }),
                ...(ownerState.size === "medium" && { padding: theme.spacing(2, 3) }),
                ...(ownerState.size === "large" && { padding: theme.spacing(2, 5.5) }),
              }
            : ownerState.variant === "outlined"
              ? {
                  ...(ownerState.size === "small" && { padding: theme.spacing(1.75, 2.75) }),
                  ...(ownerState.size === "medium" && { padding: theme.spacing(1.75, 5.25) }),
                  ...(ownerState.size === "large" && { padding: theme.spacing(1.75, 6.25) }),
                }
              : {
                  ...(ownerState.size === "small" && { padding: theme.spacing(2, 3) }),
                  ...(ownerState.size === "medium" && { padding: theme.spacing(2, 5.5) }),
                  ...(ownerState.size === "large" && { padding: theme.spacing(2, 6.5) }),
                }),
        }),
        contained: ({ ownerState }) => ({
          boxShadow: "var(--mui-customShadows-xs)",
          ...(!ownerState.disabled && {
            "&:hover, &.Mui-focusVisible": { boxShadow: "var(--mui-customShadows-sm)" },
            "&:active": { boxShadow: "none" },
          }),
        }),
        sizeSmall: ({ theme }) => ({
          lineHeight: 1.38462,
          fontSize: theme.typography.body2.fontSize,
          borderRadius: "var(--mui-shape-customBorderRadius-md, 6px)",
        }),
        sizeLarge: {
          fontSize: "1.0625rem",
          lineHeight: 1.529412,
          borderRadius: "var(--mui-shape-customBorderRadius-xl, 10px)",
        },
        startIcon: ({ theme, ownerState }) => ({
          marginInlineEnd: theme.spacing(ownerState.size === "small" ? 1.5 : ownerState.size === "medium" ? 2 : 2.5),
          ...iconButtonSizeStyles(ownerState.size),
        }),
        endIcon: ({ theme, ownerState }) => ({
          marginInlineStart: theme.spacing(ownerState.size === "small" ? 1.5 : ownerState.size === "medium" ? 2 : 2.5),
          ...iconButtonSizeStyles(ownerState.size),
        }),
      },
    },
    MuiIconButton: {
      styleOverrides: {
        root: {
          "& .MuiSvgIcon-root, & svg": { fontSize: "inherit" },
          "&.Mui-disabled": { opacity: 0.45 },
        },
        sizeSmall: ({ theme }) => ({ padding: theme.spacing(1.75), fontSize: "1.25rem" }),
        sizeMedium: ({ theme }) => ({ padding: theme.spacing(2), fontSize: "1.375rem" }),
        sizeLarge: ({ theme }) => ({ padding: theme.spacing(2.25), fontSize: "1.5rem" }),
      },
    },
    MuiCard: {
      styleOverrides: {
        root: ({ ownerState }) => ({
          borderRadius: "var(--mui-shape-customBorderRadius-xl, 10px)",
          ...(ownerState.variant !== "outlined" && {
            boxShadow: "var(--mui-customShadows-md)",
          }),
        }),
      },
    },
    MuiCardHeader: {
      styleOverrides: {
        root: ({ theme }) => ({
          padding: theme.spacing(5),
          "& + .MuiCardContent-root, & + .MuiCardActions-root": { paddingBlockStart: 0 },
        }),
        subheader: ({ theme }) => ({
          ...theme.typography.subtitle1,
          color: "rgb(var(--mui-palette-text-primaryChannel) / 0.55)",
        }),
      },
    },
    MuiCardContent: {
      styleOverrides: {
        root: ({ theme }) => ({
          padding: theme.spacing(5),
          color: "var(--mui-palette-text-secondary)",
          "&:last-child": { paddingBlockEnd: theme.spacing(5) },
          "& + .MuiCardHeader-root, & + .MuiCardContent-root, & + .MuiCardActions-root": { paddingBlockStart: 0 },
        }),
      },
    },
    MuiCardActions: {
      styleOverrides: {
        root: ({ theme }) => ({
          padding: theme.spacing(5),
          "& .MuiButtonBase-root:not(:first-of-type)": { marginInlineStart: theme.spacing(4) },
        }),
      },
    },
    MuiPaper: {
      styleOverrides: {
        root: { backgroundImage: "none" },
      },
    },
    MuiAppBar: {
      styleOverrides: {
        root: { backgroundImage: "none" },
      },
    },
    MuiDrawer: {
      styleOverrides: {
        paper: {
          boxShadow: "var(--mui-customShadows-lg)",
          backgroundImage: "none",
        },
      },
    },
    MuiDialog: {
      styleOverrides: {
        paper: ({ theme }) => ({
          borderRadius: "14px",
          boxShadow: "var(--mui-customShadows-lg)",
          backgroundImage: "none",
          "& > form": {
            display: "flex",
            flexDirection: "column",
            flex: "1 1 auto",
            minHeight: 0,
            overflow: "hidden",
          },
          "& > form > .MuiDialogContent-root": {
            flex: "1 1 auto",
            overflowY: "auto",
          },
          [theme.breakpoints.down("sm")]: {
            "&:not(.MuiDialog-paperFullScreen)": {
              margin: theme.spacing(2),
              width: `calc(100% - ${theme.spacing(4)})`,
              maxWidth: `calc(100% - ${theme.spacing(4)})`,
              maxHeight: `calc(100% - ${theme.spacing(4)})`,
            },
            "&.MuiDialog-paperFullWidth.MuiDialog-paperWidthMd, &.MuiDialog-paperFullWidth.MuiDialog-paperWidthLg, &.MuiDialog-paperFullWidth.MuiDialog-paperWidthXl": {
              margin: 0,
              width: "100%",
              maxWidth: "100%",
              height: "100%",
              maxHeight: "100%",
              borderRadius: 0,
              paddingTop: "env(safe-area-inset-top, 0px)",
              paddingBottom: "env(safe-area-inset-bottom, 0px)",
            },
          },
        }),
      },
    },
    MuiDialogTitle: {
      defaultProps: { variant: "h5" },
      styleOverrides: {
        root: ({ theme }) => ({
          padding: theme.spacing(5),
          fontWeight: 600,
          [theme.breakpoints.down("sm")]: { padding: theme.spacing(3) },
          "& + .MuiDialogContent-root": { paddingTop: `${theme.spacing(5)} !important` },
          "& + .MuiDialogActions-root": { paddingBlockStart: 0 },
        }),
      },
    },
    MuiDialogContent: {
      styleOverrides: {
        root: ({ theme }) => ({
          padding: theme.spacing(5),
          paddingTop: `${theme.spacing(5)} !important`,
          [theme.breakpoints.down("sm")]: { padding: theme.spacing(3), paddingTop: `${theme.spacing(3)} !important` },
          "& + .MuiDialogContent-root, & + .MuiDialogActions-root": { paddingBlockStart: 0 },
        }),
      },
    },
    MuiDialogActions: {
      styleOverrides: {
        root: ({ theme }) => ({
          padding: theme.spacing(5),
          [theme.breakpoints.up("sm")]: {
            "& .MuiButtonBase-root:not(:first-of-type)": { marginInlineStart: theme.spacing(4) },
          },
          [theme.breakpoints.down("sm")]: {
            padding: theme.spacing(2.5),
            gap: theme.spacing(2),
            flexWrap: "wrap",
          },
        }),
      },
    },
    MuiTextField: { defaultProps: { variant: "outlined" } },
    MuiInputBase: {
      styleOverrides: {
        root: {
          lineHeight: 1.6,
        },
        input: ({ theme }) => ({
          [theme.breakpoints.down("sm")]: { fontSize: "16px" },
        }),
      },
    },
    MuiOutlinedInput: {
      styleOverrides: {
        root: ({ theme }) => ({
          borderRadius: "var(--mui-shape-customBorderRadius-lg, 8px)",
          "&.MuiInputBase-sizeSmall": {
            borderRadius: "var(--mui-shape-customBorderRadius-md, 6px)",
          },
          "&:not(.Mui-focused):not(.Mui-error):not(.Mui-disabled):hover .MuiOutlinedInput-notchedOutline": {
            borderColor: "var(--mui-palette-action-active)",
          },
          "&.Mui-focused .MuiOutlinedInput-notchedOutline": {
            borderColor: "var(--mui-palette-primary-main)",
            borderWidth: 1.5,
          },
          "&.Mui-disabled .MuiOutlinedInput-notchedOutline": {
            borderColor: "var(--mui-palette-divider)",
          },
          "&.MuiInputBase-multiline": {
            padding: theme.spacing(3, 4),
          },
        }),
        notchedOutline: {
          borderColor: "var(--fo-input-border)",
        },
      },
    },
    MuiFormHelperText: {
      styleOverrides: {
        root: ({ theme }) => ({
          lineHeight: 1.2,
          letterSpacing: "unset",
          marginBlockStart: theme.spacing(1),
          marginInline: theme.spacing(3),
        }),
      },
    },
    MuiAutocomplete: {
      defaultProps: { slotProps: { chip: { size: "small" } } },
      styleOverrides: {
        paper: {
          boxShadow: "var(--mui-customShadows-lg)",
          borderRadius: "10px",
          marginBlockStart: "0.125rem",
        },
        listbox: ({ theme }) => ({
          "& .MuiAutocomplete-option": {
            padding: theme.spacing(2, 4),
            '&[aria-selected="true"]': {
              backgroundColor: "var(--mui-palette-primary-lightOpacity)",
              color: "var(--mui-palette-primary-main)",
              "&.Mui-focused, &.Mui-focusVisible": {
                backgroundColor: "var(--mui-palette-primary-mainOpacity)",
              },
            },
          },
          "& .MuiAutocomplete-option.Mui-focusVisible": {
            backgroundColor: "var(--mui-palette-action-hover)",
          },
        }),
      },
    },
    MuiChip: {
      styleOverrides: {
        root: ({ ownerState, theme }) => ({
          ...theme.typography.body2,
          fontWeight: 500,
          borderRadius: "999px",
          "&.MuiChip-outlined:not(.MuiChip-colorDefault)": {
            borderColor: `var(--mui-palette-${ownerState.color}-main)`,
          },
        }),
        colorPrimary: {
          "&.MuiChip-filled": { backgroundColor: "var(--mui-palette-primary-lightOpacity)", color: "var(--mui-palette-primary-main)" },
        },
        colorSecondary: {
          "&.MuiChip-filled": { backgroundColor: "var(--mui-palette-secondary-lightOpacity)", color: "var(--mui-palette-secondary-main)" },
        },
        colorSuccess: {
          "&.MuiChip-filled": { backgroundColor: "var(--mui-palette-success-lightOpacity)", color: "var(--mui-palette-success-main)" },
        },
        colorWarning: {
          "&.MuiChip-filled": { backgroundColor: "var(--mui-palette-warning-lightOpacity)", color: "var(--mui-palette-warning-main)" },
        },
        colorError: {
          "&.MuiChip-filled": { backgroundColor: "var(--mui-palette-error-lightOpacity)", color: "var(--mui-palette-error-main)" },
        },
        colorInfo: {
          "&.MuiChip-filled": { backgroundColor: "var(--mui-palette-info-lightOpacity)", color: "var(--mui-palette-info-main)" },
        },
        label: ({ ownerState, theme }) => ({
          paddingInline: theme.spacing(ownerState.size === "small" ? 2 : 3),
        }),
      },
    },
    MuiAlert: {
      styleOverrides: {
        root: ({ theme }) => ({
          borderRadius: "var(--mui-shape-customBorderRadius-lg, 8px)",
          padding: theme.spacing(3, 4),
          gap: theme.spacing(3),
          ...theme.typography.body2,
        }),
        icon: {
          padding: 0,
          margin: 0,
          alignItems: "center",
        },
        message: { padding: 0, alignSelf: "center" },
      },
    },
    MuiAvatar: {
      styleOverrides: {
        root: ({ theme }) => ({
          color: "var(--mui-palette-text-primary)",
          fontSize: theme.typography.body1.fontSize,
          lineHeight: 1.2,
        }),
        rounded: { borderRadius: "var(--mui-shape-customBorderRadius-lg, 8px)" },
      },
    },
    MuiBadge: {
      styleOverrides: {
        standard: ({ theme }) => ({
          height: 20,
          minWidth: 20,
          fontSize: "0.7rem",
          fontWeight: 700,
          lineHeight: 1.07692,
          padding: theme.spacing(0.5, 1.5),
          borderRadius: 11,
        }),
      },
    },
    MuiBreadcrumbs: {
      styleOverrides: {
        root: {
          "& a": {
            textDecoration: "none",
            color: "var(--mui-palette-text-secondary)",
            "&:hover": { color: "var(--mui-palette-text-primary)" },
          },
        },
      },
    },
    MuiTabs: {
      styleOverrides: {
        root: ({ ownerState }) => ({
          minBlockSize: 38,
          ...(ownerState.orientation === "horizontal"
            ? { borderBlockEnd: "1px solid var(--mui-palette-divider)" }
            : { borderInlineEnd: "1px solid var(--mui-palette-divider)" }),
        }),
        indicator: {
          height: 2,
          borderRadius: 2,
          backgroundColor: "var(--mui-palette-primary-main)",
        },
      },
    },
    MuiTab: {
      styleOverrides: {
        root: ({ theme }) => ({
          textTransform: "none",
          fontWeight: 500,
          lineHeight: 1.4667,
          padding: theme.spacing(2, 5),
          minBlockSize: 38,
          color: "var(--mui-palette-text-secondary)",
          "&.Mui-selected": { color: "var(--mui-palette-primary-main)", fontWeight: 600 },
        }),
      },
    },
    MuiTableContainer: {
      styleOverrides: {
        root: ({ theme }) => ({
          overflowX: "auto",
          WebkitOverflowScrolling: "touch",
          [theme.breakpoints.down("md")]: { "& > .MuiTable-root": { minWidth: 640 } },
        }),
      },
    },
    MuiTableCell: {
      styleOverrides: {
        root: { borderColor: "var(--mui-palette-divider)" },
        head: {
          fontWeight: 600,
          fontSize: "0.75rem",
          letterSpacing: "0.02em",
          color: "var(--mui-palette-text-secondary)",
          backgroundColor: "var(--fo-table-header-bg)",
          borderBottom: "1px solid var(--mui-palette-divider)",
        },
      },
    },
    MuiTablePagination: {
      styleOverrides: {
        toolbar: ({ theme }) => ({ paddingInlineEnd: `${theme.spacing(3)} !important` }),
        selectLabel: ({ theme }) => ({ ...theme.typography.body2, color: "var(--mui-palette-text-secondary)" }),
        displayedRows: ({ theme }) => ({ ...theme.typography.body2 }),
        actions: ({ theme }) => ({
          marginInlineStart: theme.spacing(4),
          "& .MuiIconButton-root:last-of-type": { marginInlineStart: theme.spacing(1.5) },
        }),
      },
    },
    MuiLinearProgress: {
      styleOverrides: {
        root: {
          blockSize: 6,
          borderRadius: "var(--mui-shape-borderRadius, 10px)",
          "& .MuiLinearProgress-bar": { borderRadius: "var(--mui-shape-borderRadius, 10px)" },
        },
      },
    },
    MuiListItemButton: {
      styleOverrides: {
        root: {
          borderRadius: "var(--mui-shape-customBorderRadius-lg, 8px)",
          gap: "0.5rem",
          "&.Mui-selected": {
            backgroundColor: "var(--mui-palette-primary-lightOpacity)",
            color: "var(--mui-palette-primary-main)",
            "&:hover, &.Mui-focused, &.Mui-focusVisible": {
              backgroundColor: "var(--mui-palette-primary-mainOpacity)",
            },
            "& .MuiListItemIcon-root": { color: "var(--mui-palette-primary-main)" },
          },
        },
      },
    },
    MuiListItemIcon: {
      styleOverrides: {
        root: {
          minInlineSize: 0,
          color: "var(--mui-palette-text-primary)",
        },
      },
    },
    MuiMenu: {
      styleOverrides: {
        paper: ({ theme }) => ({
          marginBlockStart: theme.spacing(0.5),
          borderRadius: "10px",
          boxShadow: "var(--mui-customShadows-lg)",
        }),
      },
    },
    MuiMenuItem: {
      styleOverrides: {
        root: ({ theme }) => ({
          paddingBlock: theme.spacing(2),
          paddingInline: theme.spacing(4),
          gap: theme.spacing(2),
          color: "var(--mui-palette-text-primary)",
          "& .MuiListItemIcon-root": { minInlineSize: 0 },
          "&.Mui-selected": {
            backgroundColor: "var(--mui-palette-primary-lightOpacity)",
            color: "var(--mui-palette-primary-main)",
            "& .MuiListItemIcon-root": { color: "var(--mui-palette-primary-main)" },
            "&:hover, &.Mui-focused, &.Mui-focusVisible": {
              backgroundColor: "var(--mui-palette-primary-mainOpacity)",
            },
          },
        }),
      },
    },
    MuiPopover: {
      styleOverrides: {
        paper: {
          borderRadius: "14px",
          boxShadow: "var(--mui-customShadows-sm)",
        },
      },
    },
    MuiCheckbox: {
      styleOverrides: {
        root: ({ ownerState, theme }) => ({
          padding: theme.spacing(ownerState.size === "small" ? 1 : 1.5),
          "&.Mui-disabled": { opacity: 0.45 },
        }),
      },
    },
    MuiRadio: {
      styleOverrides: {
        root: ({ ownerState, theme }) => ({
          padding: theme.spacing(ownerState.size === "small" ? 1 : 1.5),
          "&.Mui-disabled": { opacity: 0.45 },
        }),
      },
    },
    MuiSwitch: {
      defaultProps: { disableRipple: true },
      styleOverrides: {
        root: {
          "&:has(.Mui-disabled)": { opacity: 0.45 },
        },
        thumb: {
          boxShadow: "var(--mui-customShadows-xs)",
        },
        track: {
          opacity: 1,
          borderRadius: 10,
          backgroundColor: "var(--mui-palette-action-focus)",
          boxShadow: "0 0 4px rgb(0 0 0 / 0.16) inset",
        },
      },
    },
    MuiTooltip: {
      styleOverrides: {
        tooltip: ({ theme }) => ({
          fontSize: theme.typography.subtitle2.fontSize,
          lineHeight: 1.53846,
          color: "var(--fo-tooltip-text)",
          backgroundColor: "var(--fo-tooltip-bg)",
          borderRadius: "var(--mui-shape-customBorderRadius-md, 6px)",
          paddingInline: theme.spacing(3),
          margin: 0,
        }),
      },
    },
    MuiSnackbarContent: {
      styleOverrides: {
        root: ({ theme }) => ({
          borderRadius: "var(--mui-shape-customBorderRadius-lg, 8px)",
          padding: theme.spacing(0, 4),
          boxShadow: "var(--mui-customShadows-xs)",
        }),
      },
    },
    MuiLink: { defaultProps: { underline: "hover" } },
  },
});
