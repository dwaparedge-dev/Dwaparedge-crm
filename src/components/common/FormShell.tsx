"use client";
import Alert from "@mui/material/Alert";
import Box from "@mui/material/Box";
import Button from "@mui/material/Button";
import Dialog from "@mui/material/Dialog";
import DialogActions from "@mui/material/DialogActions";
import DialogContent from "@mui/material/DialogContent";
import DialogTitle from "@mui/material/DialogTitle";
import IconButton from "@mui/material/IconButton";
import Typography from "@mui/material/Typography";
import CloseIcon from "@mui/icons-material/Close";

interface Props {
  open: boolean;
  title: string;
  onClose: () => void;
  onSubmit: (e: React.FormEvent<HTMLFormElement>) => void;
  submitting?: boolean;
  submitDisabled?: boolean;
  submitLabel: string;
  submittingLabel?: string;
  error?: string | null;
  maxWidth?: "sm" | "md" | "lg" | "xl";
  children: React.ReactNode;
}

/** Add / edit popup in FactoONE's modal style (light + dark aware). */
export function FormShell({
  open,
  title,
  onClose,
  onSubmit,
  submitting,
  submitDisabled,
  submitLabel,
  submittingLabel = "Saving…",
  error,
  maxWidth = "md",
  children,
}: Props) {
  return (
    <Dialog
      open={open}
      onClose={submitting ? undefined : onClose}
      maxWidth={maxWidth}
      fullWidth
      scroll="paper"
      slotProps={{ paper: { sx: { borderRadius: "14px" } } }}
    >
      <Box component="form" noValidate onSubmit={onSubmit} sx={{ display: "flex", flexDirection: "column", minHeight: 0, flex: 1 }}>
        <DialogTitle
          sx={{
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            pt: 4,
            pb: 3,
            borderBottom: "1px solid var(--mui-palette-divider)",
          }}
        >
          <Typography component="span" variant="h6" sx={{ fontWeight: 700, fontSize: "1.0625rem", color: "var(--mui-palette-text-primary)" }}>
            {title}
          </Typography>
          <IconButton onClick={onClose} size="small" disabled={submitting} aria-label="Close">
            <CloseIcon fontSize="small" />
          </IconButton>
        </DialogTitle>
        <DialogContent
          sx={{
            pt: 4,
            "&&": { pt: 4 },
            "& .MuiCard-root": {
              boxShadow: "none",
              border: "1px solid var(--mui-palette-divider)",
              borderRadius: "10px",
              mb: 3,
            },
          }}
        >
          {error && <Alert severity="error" sx={{ mb: 3 }}>{error}</Alert>}
          {children}
        </DialogContent>
        <DialogActions sx={{ px: 5, py: 3, gap: 2, borderTop: "1px solid var(--mui-palette-divider)" }}>
          <Button onClick={onClose} variant="outlined" disabled={submitting} sx={{ borderRadius: "8px" }}>
            Cancel
          </Button>
          <Button type="submit" variant="contained" disabled={submitting || submitDisabled} sx={{ borderRadius: "8px", minWidth: 130 }}>
            {submitting ? submittingLabel : submitLabel}
          </Button>
        </DialogActions>
      </Box>
    </Dialog>
  );
}
