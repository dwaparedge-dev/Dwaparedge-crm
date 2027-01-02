import type { Metadata, Viewport } from "next";
import { Inter } from "next/font/google";
import InitColorSchemeScript from "@mui/material/InitColorSchemeScript";
import "./globals.css";
import { Providers } from "@/components/common/Providers";

const inter = Inter({ variable: "--font-inter", subsets: ["latin"], display: "swap" });

export const viewport: Viewport = {
  themeColor: "#F7F7F9",
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
  interactiveWidget: "resizes-content",
};

export const metadata: Metadata = {
  title: { default: "DwaparEdge CRM", template: "%s · DwaparEdge CRM" },
  description: "Clients, sales, invoices, payments and software licences in one place.",
  applicationName: "DwaparEdge CRM",
  manifest: "/manifest.webmanifest",
  appleWebApp: { capable: true, statusBarStyle: "default", title: "DwaparEdge" },
  formatDetection: { telephone: false },
  icons: {
    icon: [{ url: "/dwaparedge-icon.png", sizes: "475x475", type: "image/png" }],
    shortcut: [{ url: "/dwaparedge-icon.png", type: "image/png" }],
    apple: [{ url: "/dwaparedge-icon.png", sizes: "475x475", type: "image/png" }],
  },
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" className={inter.variable} suppressHydrationWarning>
      <body>
        <InitColorSchemeScript attribute="data" defaultMode="light" modeStorageKey="dwaparedge-mui-template-mode" />
        <Providers>{children}</Providers>
      </body>
    </html>
  );
}
