"use client";
import Box from "@mui/material/Box";
import WavyGradientHeader from "@/components/shared/WavyGradientHeader";
import type { Crumb } from "./crumb";

export type { Crumb };

/** FactoOne animated primary-gradient page banner with title, subtitle, and actions on the right. */
export function PageHeader({ title, subtitle, actions }: { title: React.ReactNode; subtitle?: React.ReactNode; crumbs?: Crumb[]; actions?: React.ReactNode }) {
  return (
    <Box sx={{ mt: 0 }}>
      <WavyGradientHeader compact title={title} subtitle={typeof subtitle === "string" ? subtitle : undefined}>
        {actions}
      </WavyGradientHeader>
    </Box>
  );
}
