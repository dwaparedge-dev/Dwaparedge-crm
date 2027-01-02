"use client";
import { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import Avatar from "@mui/material/Avatar";
import Badge from "@mui/material/Badge";
import Box from "@mui/material/Box";
import Button from "@mui/material/Button";
import Divider from "@mui/material/Divider";
import Drawer from "@mui/material/Drawer";
import IconButton from "@mui/material/IconButton";
import List from "@mui/material/List";
import ListItemButton from "@mui/material/ListItemButton";
import ListItemIcon from "@mui/material/ListItemIcon";
import ListItemText from "@mui/material/ListItemText";
import Menu from "@mui/material/Menu";
import MenuItem from "@mui/material/MenuItem";
import Popover from "@mui/material/Popover";
import Tooltip from "@mui/material/Tooltip";
import Typography from "@mui/material/Typography";
import useMediaQuery from "@mui/material/useMediaQuery";
import { useColorScheme, useTheme } from "@mui/material/styles";
import MenuIcon from "@mui/icons-material/Menu";
import DashboardIcon from "@mui/icons-material/SpaceDashboardOutlined";
import TasksIcon from "@mui/icons-material/TaskAltOutlined";
import DemoRequestsIcon from "@mui/icons-material/ContactPhoneOutlined";
import ClientsIcon from "@mui/icons-material/BusinessOutlined";
import ProductsIcon from "@mui/icons-material/Inventory2Outlined";
import SalesIcon from "@mui/icons-material/HandshakeOutlined";
import LicensesIcon from "@mui/icons-material/VpnKeyOutlined";
import InvoicesIcon from "@mui/icons-material/ReceiptLongOutlined";
import PaymentsIcon from "@mui/icons-material/PaymentsOutlined";
import SettingsIcon from "@mui/icons-material/SettingsOutlined";
import NotificationsIcon from "@mui/icons-material/NotificationsNoneOutlined";
import AnalyticsIcon from "@mui/icons-material/InsightsOutlined";
import LockIcon from "@mui/icons-material/LockOutlined";
import LogoutIcon from "@mui/icons-material/Logout";
import LightModeIcon from "@mui/icons-material/LightModeOutlined";
import DarkModeIcon from "@mui/icons-material/DarkModeOutlined";
import PowerSettingsNewIcon from "@mui/icons-material/PowerSettingsNewRounded";
import { IdleSignOut } from "./IdleSignOut";
import { NAV_ITEMS, visibleNavGroups, type NavItem } from "./nav";
import { useNotify } from "@/components/common/Notify";
import { ChangePasswordDialog } from "./ChangePasswordDialog";
import { PageSearch } from "./PageSearch";
import { useNewDemoRequestCount } from "@/features/demo-requests/useNewDemoRequestCount";
import { useDeskCounts } from "@/features/tasks/useDeskCounts";
import { CurrentUserProvider, type CurrentUserValue } from "./CurrentUserContext";

const FULL = 260;
const MINI = 71;

const ICONS: Record<NavItem["icon"], React.ReactNode> = {
  dashboard: <DashboardIcon />,
  analytics: <AnalyticsIcon />,
  tasks: <TasksIcon />,
  demoRequests: <DemoRequestsIcon />,
  clients: <ClientsIcon />,
  products: <ProductsIcon />,
  sales: <SalesIcon />,
  licenses: <LicensesIcon />,
  invoices: <InvoicesIcon />,
  purchaseInvoices: <InvoicesIcon />,
  vendors: <ClientsIcon />,
  payments: <PaymentsIcon />,
  settings: <SettingsIcon />,
};

/** Double-chevron collapse toggle SVG matching FactoOne's vertical navigation header. */
function MenuToggleSvg({ flipped }: { flipped: boolean }) {
  return (
    <svg
      width="22"
      height="22"
      viewBox="0 0 24 24"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      style={{
        display: "block",
        transform: flipped ? "rotate(180deg)" : "rotate(0deg)",
        transition: "transform 220ms ease-in-out",
      }}
    >
      <path
        d="M8.47365 11.7183C8.11707 12.0749 8.11707 12.6531 8.47365 13.0097L12.071 16.607C12.4615 16.9975 12.4615 17.6305 12.071 18.021C11.6805 18.4115 11.0475 18.4115 10.657 18.021L5.83009 13.1941C5.37164 12.7356 5.37164 11.9924 5.83009 11.5339L10.657 6.707C11.0475 6.31653 11.6805 6.31653 12.071 6.707C12.4615 7.09747 12.4615 7.73053 12.071 8.121L8.47365 11.7183Z"
        fill="var(--mui-palette-text-primary)"
      />
      <path
        d="M14.3584 11.8336C14.0654 12.1266 14.0654 12.6014 14.3584 12.8944L18.071 16.607C18.4615 16.9975 18.4615 17.6305 18.071 18.021C17.6805 18.4115 17.0475 18.4115 16.657 18.021L11.6819 13.0459C11.3053 12.6693 11.3053 12.0587 11.6819 11.6821L16.657 6.707C17.0475 6.31653 17.6805 6.31653 18.071 6.707C18.4615 7.09747 18.4615 7.73053 18.071 8.121L14.3584 11.8336Z"
        fill="var(--mui-palette-text-disabled)"
      />
    </svg>
  );
}

export function AppShell({ user, children }: { user: CurrentUserValue; children: React.ReactNode }) {
  const theme = useTheme();
  const { mode, systemMode, setMode } = useColorScheme();
  const isDark = (mode === "system" ? systemMode : mode) === "dark";
  const isDesktop = useMediaQuery(theme.breakpoints.up("md"));
  const [collapsed, setCollapsed] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [menuAnchor, setMenuAnchor] = useState<HTMLElement | null>(null);
  const [bellAnchor, setBellAnchor] = useState<HTMLElement | null>(null);
  const [changingPassword, setChangingPassword] = useState(false);
  const pathname = usePathname();
  const router = useRouter();
  const notify = useNotify();
  const newDemoRequests = useNewDemoRequestCount();
  const deskCounts = useDeskCounts();

  // What the bell and the sidebar badges count. "Is anything waiting" is decided here, once.
  const bellTotal = newDemoRequests + deskCounts.badge;
  const anythingWaiting = bellTotal > 0;
  const navBadges: Record<string, { count: number; label: string } | undefined> = {
    "/demo-requests": { count: newDemoRequests, label: `${newDemoRequests} new` },
    "/tasks": { count: deskCounts.badge, label: `${deskCounts.badge} overdue or due for a follow-up` },
  };

  const mini = isDesktop && collapsed;
  const width = isDesktop ? (collapsed ? MINI : FULL) : 0;

  // "/tasks" is also the start of "/tasks/all", so the longest matching href is the page we are on.
  const activeHref = NAV_ITEMS
    .filter((i) => (i.href === "/" ? pathname === "/" : pathname.startsWith(i.href)))
    .reduce((best, i) => (i.href.length > best.length ? i.href : best), "");

  async function logout() {
    setMenuAnchor(null);
    try {
      const res = await fetch("/api/auth/logout", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: "{}",
      });
      if (!res.ok) throw new Error();
      router.replace("/login");
      router.refresh();
    } catch {
      notify.error("Could not sign out. Please try again.");
    }
  }

  const toggleMode = () => setMode(isDark ? "light" : "dark");

  const nav = (
    <Box
      sx={{
        display: "flex",
        flexDirection: "column",
        height: "100%",
        bgcolor: "var(--mui-palette-background-default)",
        color: "var(--mui-palette-text-primary)",
      }}
    >
      {/* Brand header */}
      <Box
        sx={{
          display: "flex",
          alignItems: "center",
          justifyContent: mini ? "center" : "space-between",
          gap: 1,
          px: mini ? 1.5 : 5,
          py: mini ? 4 : 4,
          minHeight: 72,
        }}
      >
        {mini ? (
          <Tooltip title="Expand sidebar" placement="right">
            <Box
              component="button"
              type="button"
              onClick={() => setCollapsed(false)}
              aria-label="Expand sidebar"
              sx={{
                display: "inline-flex",
                alignItems: "center",
                justifyContent: "center",
                border: 0,
                bgcolor: "transparent",
                cursor: "pointer",
                p: 0.75,
                borderRadius: "8px",
                "&:hover": { bgcolor: "var(--mui-palette-action-hover)" },
              }}
            >
              <Image
                src="/dwaparedge-icon.png"
                alt="DwaparEdge"
                width={475}
                height={475}
                preload
                style={{ width: 32, height: 32, flexShrink: 0, display: "block", objectFit: "contain" }}
              />
            </Box>
          </Tooltip>
        ) : (
          <Box
            component={Link}
            href="/"
            aria-label="DwaparEdge CRM home"
            onClick={() => setMobileOpen(false)}
            sx={{
              display: "inline-flex",
              alignItems: "center",
              borderRadius: "8px",
              textDecoration: "none",
              minWidth: 0,
              flexShrink: 1,
              px: isDark ? 1.5 : 0,
              py: isDark ? 0.5 : 0,
              bgcolor: isDark ? "rgba(255, 255, 255, 0.92)" : "transparent",
              transition: "opacity 0.15s ease",
              "&:hover": { opacity: 0.92 },
            }}
          >
            <Box sx={{ height: 38, display: "flex", alignItems: "center", minWidth: 0 }}>
              <Image
                src="/dwaparedge-logo.png"
                alt="DwaparEdge CRM"
                width={1344}
                height={377}
                preload
                style={{ height: "100%", width: "auto", maxWidth: "100%", objectFit: "contain", display: "block" }}
              />
            </Box>
          </Box>
        )}
        {isDesktop && !mini && (
          <Tooltip title="Collapse sidebar">
            <IconButton
              size="small"
              aria-label="Collapse sidebar"
              onClick={() => setCollapsed(true)}
              sx={{
                color: "var(--mui-palette-text-secondary)",
                "&:hover": { bgcolor: "var(--mui-palette-action-hover)" },
              }}
            >
              <MenuToggleSvg flipped={false} />
            </IconButton>
          </Tooltip>
        )}
      </Box>

      {/* Navigation groups matching FactoOne's VerticalMenu + GroupLabel */}
      <Box
        component="nav"
        aria-label="Main navigation"
        sx={{
          px: mini ? 2.5 : 3,
          pt: 1,
          pb: 3,
          flexGrow: 1,
          overflowY: "auto",
          overflowX: "hidden",
          "&::-webkit-scrollbar": { width: 4 },
          "&::-webkit-scrollbar-thumb": { bgcolor: "var(--mui-palette-divider)", borderRadius: 4 },
        }}
      >
        {visibleNavGroups(user.permissions).map((group, gi) => (
          <Box key={group.title} sx={{ mb: 1.5 }}>
            {mini ? (
              gi > 0 && <Divider sx={{ my: 2, mx: 1, borderColor: "var(--mui-palette-divider)" }} />
            ) : (
              <Box
                sx={{
                  display: "flex",
                  alignItems: "center",
                  gap: 1.5,
                  px: 2,
                  pt: gi === 0 ? 1 : 3.5,
                  pb: 1.5,
                }}
              >
                <Box sx={{ flexGrow: 1, height: 0, borderTop: "1px solid var(--mui-palette-divider)" }} />
                <Box
                  sx={{
                    width: 6,
                    height: 6,
                    borderRadius: "50%",
                    bgcolor: group.dot,
                    flexShrink: 0,
                  }}
                />
                <Typography
                  sx={{
                    fontSize: "0.6875rem",
                    fontWeight: 700,
                    letterSpacing: "0.08em",
                    textTransform: "uppercase",
                    color: "var(--mui-palette-text-secondary)",
                    lineHeight: 1,
                    flexShrink: 0,
                  }}
                >
                  {group.title}
                </Typography>
                <Box sx={{ flexGrow: 1, height: 0, borderTop: "1px solid var(--mui-palette-divider)" }} />
              </Box>
            )}
            <List disablePadding>
              {group.items.map((item) => {
                const selected = item.href === activeHref;
                const badge = navBadges[item.href];
                const button = (
                  <ListItemButton
                    key={item.href}
                    component={item.ready ? Link : "div"}
                    {...(item.ready ? { href: item.href } : { "aria-disabled": true })}
                    disabled={!item.ready}
                    selected={selected}
                    onClick={() => setMobileOpen(false)}
                    sx={{
                      borderRadius: "var(--mui-shape-customBorderRadius-lg, 8px)",
                      mb: 1,
                      py: 2,
                      px: mini ? 2 : 3,
                      minHeight: 40,
                      gap: mini ? 0 : 2,
                      justifyContent: mini ? "center" : "flex-start",
                      color: selected ? "var(--mui-palette-primary-contrastText)" : "var(--mui-palette-text-primary)",
                      bgcolor: selected ? "var(--mui-palette-primary-main)" : "transparent",
                      boxShadow: selected ? "var(--mui-customShadows-xs)" : "none",
                      transition: "background-color 150ms ease, color 150ms ease, box-shadow 150ms ease",
                      "& .MuiListItemIcon-root": {
                        minWidth: 0,
                        color: selected ? "var(--mui-palette-primary-contrastText)" : "var(--mui-palette-text-secondary)",
                        transition: "color 150ms ease",
                        "& svg": { fontSize: "1.25rem" },
                      },
                      "& .MuiListItemText-primary": {
                        color: selected ? "var(--mui-palette-primary-contrastText)" : "var(--mui-palette-text-primary)",
                      },
                      "&:hover": {
                        bgcolor: selected ? "var(--mui-palette-primary-dark)" : "var(--mui-palette-action-hover)",
                        color: selected ? "var(--mui-palette-primary-contrastText)" : "var(--mui-palette-text-primary)",
                        "& .MuiListItemIcon-root": {
                          color: selected ? "var(--mui-palette-primary-contrastText)" : "var(--mui-palette-text-primary)",
                        },
                      },
                      "&.Mui-selected": {
                        bgcolor: "var(--mui-palette-primary-main)",
                        color: "var(--mui-palette-primary-contrastText)",
                        boxShadow: "var(--mui-customShadows-xs)",
                        "&:hover, &.Mui-focusVisible": {
                          bgcolor: "var(--mui-palette-primary-dark)",
                        },
                        "& .MuiListItemIcon-root": {
                          color: "var(--mui-palette-primary-contrastText)",
                        },
                        "& .MuiTypography-root": {
                          color: "var(--mui-palette-primary-contrastText)",
                        },
                      },
                    }}
                  >
                    <ListItemIcon>
                      {badge ? (
                        <Badge
                          color="error"
                          max={99}
                          badgeContent={badge.count}
                          aria-label={badge.label}
                          sx={{ "& .MuiBadge-badge": { fontSize: "0.625rem", height: 16, minWidth: 16, px: 0.75 } }}
                        >
                          {ICONS[item.icon]}
                        </Badge>
                      ) : (
                        ICONS[item.icon]
                      )}
                    </ListItemIcon>
                    {!mini && (
                      <ListItemText
                        primary={item.label}
                        slotProps={{
                          primary: {
                            noWrap: true,
                            sx: {
                              fontSize: "0.875rem",
                              fontWeight: selected ? 600 : 500,
                              lineHeight: 1.4,
                            },
                          },
                        }}
                      />
                    )}
                  </ListItemButton>
                );
                return mini ? (
                  <Tooltip key={item.href} title={item.label} placement="right"><span>{button}</span></Tooltip>
                ) : button;
              })}
            </List>
          </Box>
        ))}
      </Box>

      {/* Bottom UserProfileCard matching FactoOne's sidebar footer */}
      <Box sx={{ mt: "auto", px: mini ? 2 : 2.5, pb: 2.5 }}>
        <Box
          onClick={(e) => setMenuAnchor(e.currentTarget)}
          role="button"
          tabIndex={0}
          onKeyDown={(e) => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); setMenuAnchor(e.currentTarget); } }}
          aria-label="Account menu"
          sx={{
            display: "flex",
            alignItems: "center",
            justifyContent: mini ? "center" : "flex-start",
            gap: 2,
            p: mini ? 1.5 : 2,
            borderRadius: "var(--mui-shape-customBorderRadius-lg, 8px)",
            bgcolor: "var(--mui-palette-background-default)",
            border: "1px solid var(--mui-palette-divider)",
            boxShadow: "var(--mui-customShadows-xs)",
            cursor: "pointer",
            position: "relative",
            overflow: "hidden",
            transition: "border-color 0.2s ease, background-color 0.2s ease",
            "&:hover": {
              borderColor: "var(--mui-palette-primary-main)",
              bgcolor: "var(--mui-palette-background-paper)",
            },
          }}
        >
          <Box
            aria-hidden
            sx={{
              position: "absolute",
              left: 0,
              top: 0,
              width: "100%",
              height: 40,
              background: "linear-gradient(135deg, var(--mui-palette-primary-main) 0%, var(--mui-palette-primary-dark) 100%)",
              opacity: 0.1,
              pointerEvents: "none",
            }}
          />
          <Tooltip title={mini ? user.name : ""} placement="right">
            <Avatar
              sx={{
                width: 35,
                height: 35,
                zIndex: 1,
                border: "2px solid var(--mui-palette-primary-main)",
                bgcolor: "var(--mui-palette-primary-main)",
                color: "var(--mui-palette-primary-contrastText)",
                fontSize: "0.875rem",
                fontWeight: 700,
                flexShrink: 0,
              }}
            >
              {user.name.slice(0, 1).toUpperCase()}
            </Avatar>
          </Tooltip>
          {!mini && (
            <>
              <Box sx={{ display: "flex", flexDirection: "column", flex: 1, minWidth: 0, zIndex: 1 }}>
                <Typography noWrap sx={{ fontWeight: 600, fontSize: "0.85rem", lineHeight: 1.3, color: "var(--mui-palette-text-primary)" }}>
                  {user.name}
                </Typography>
                <Typography noWrap sx={{ fontSize: "0.7rem", lineHeight: 1.35, color: "var(--mui-palette-text-secondary)" }}>
                  {user.email}
                </Typography>
              </Box>
              <Tooltip title="Logout" arrow>
                <IconButton
                  size="small"
                  aria-label="Logout"
                  onClick={(e) => { e.stopPropagation(); void logout(); }}
                  sx={{
                    width: 30,
                    height: 30,
                    borderRadius: "8px",
                    zIndex: 1,
                    bgcolor: "var(--mui-palette-primary-lighterOpacity)",
                    color: "var(--mui-palette-primary-main)",
                    "&:hover": {
                      bgcolor: "var(--mui-palette-error-main)",
                      color: "#FFFFFF",
                    },
                    "& svg": { fontSize: "1rem" },
                  }}
                >
                  <PowerSettingsNewIcon />
                </IconButton>
              </Tooltip>
            </>
          )}
        </Box>
      </Box>
    </Box>
  );

  return (
    <Box sx={{ display: "flex", minHeight: "100vh", bgcolor: "var(--mui-palette-background-default)" }}>
      {isDesktop ? (
        <Drawer
          variant="permanent"
          sx={{
            width,
            flexShrink: 0,
            transition: "width 220ms ease-in-out",
            "& .MuiDrawer-paper": {
              width,
              boxSizing: "border-box",
              overflowX: "hidden",
              bgcolor: "var(--mui-palette-background-default)",
              borderRight: 0,
              boxShadow: "none",
              transition: "width 220ms ease-in-out",
            },
          }}
        >
          {nav}
        </Drawer>
      ) : (
        <Drawer
          open={mobileOpen}
          onClose={() => setMobileOpen(false)}
          ModalProps={{ keepMounted: true }}
          sx={{
            "& .MuiDrawer-paper": {
              width: FULL,
              bgcolor: "var(--mui-palette-background-default)",
              borderRight: 0,
            },
          }}
        >
          {nav}
        </Drawer>
      )}

      <Box sx={{ flexGrow: 1, minWidth: 0, display: "flex", flexDirection: "column", bgcolor: "var(--mui-palette-background-default)" }}>
        {/* Floating glassmorphic navbar container matching FactoOne's NavbarContent */}
        <Box
          component="header"
          sx={{
            position: "sticky",
            top: 0,
            zIndex: 1100,
            px: { xs: 2, md: 3 },
            pt: { xs: 2, md: 3 },
            pb: { xs: 2, md: 3 },
          }}
        >
          <Box
            sx={{
              display: "flex",
              alignItems: "center",
              justifyContent: "space-between",
              gap: { xs: 1.5, md: 3 },
              px: { xs: 2.5, md: 4 },
              py: { xs: 1.5, md: 2 },
              minHeight: 56,
              borderRadius: "14px",
              bgcolor: "var(--fo-navbar-bg)",
              backdropFilter: "blur(10px)",
              WebkitBackdropFilter: "blur(10px)",
              border: "1px solid var(--fo-navbar-border)",
              boxShadow: "var(--fo-navbar-shadow)",
            }}
          >
            <Box sx={{ display: "flex", alignItems: "center", gap: { xs: 1, sm: 2 }, minWidth: 0, flex: "1 1 0" }}>
              {!isDesktop && (
                <>
                  <IconButton
                    aria-label="Open navigation"
                    onClick={() => setMobileOpen(true)}
                    sx={{ color: "var(--mui-palette-text-primary)", p: 1.5 }}
                  >
                    <MenuIcon />
                  </IconButton>
                  <Divider orientation="vertical" flexItem sx={{ height: 24, alignSelf: "center" }} />
                </>
              )}
              <Box sx={{ display: { xs: "none", sm: "block" } }}>
                <PageSearch permissions={user.permissions} onNavigate={(href) => router.push(href)} />
              </Box>
              {!isDesktop && (
                <Box
                  component={Link}
                  href="/"
                  aria-label="DwaparEdge CRM home"
                  sx={{
                    display: { xs: "inline-flex", sm: "none" },
                    alignItems: "center",
                    textDecoration: "none",
                    minWidth: 0,
                    px: isDark ? 1.5 : 0,
                    py: isDark ? 0.5 : 0,
                    borderRadius: "6px",
                    bgcolor: isDark ? "rgba(255,255,255,0.92)" : "transparent",
                  }}
                >
                  <Box sx={{ height: 24, display: "flex", alignItems: "center" }}>
                    <Image
                      src="/dwaparedge-logo.png"
                      alt="DwaparEdge CRM"
                      width={1135}
                      height={303}
                      preload
                      style={{ height: "100%", width: "auto", display: "block" }}
                    />
                  </Box>
                </Box>
              )}
            </Box>

            <Box sx={{ display: "flex", alignItems: "center", gap: { xs: 0.75, sm: 1.5 }, flexShrink: 0 }}>
              <Tooltip title={isDark ? "Switch to light mode" : "Switch to dark mode"}>
                <IconButton
                  aria-label={isDark ? "Switch to light mode" : "Switch to dark mode"}
                  onClick={toggleMode}
                  sx={{
                    width: 38,
                    height: 38,
                    color: "var(--mui-palette-text-primary)",
                    "&:hover": { bgcolor: "var(--mui-palette-action-hover)" },
                  }}
                >
                  {isDark ? <LightModeIcon sx={{ fontSize: 20 }} /> : <DarkModeIcon sx={{ fontSize: 20 }} />}
                </IconButton>
              </Tooltip>

              <Tooltip title="Notifications">
                <IconButton
                  aria-label={anythingWaiting ? `Notifications, ${bellTotal} waiting` : "Notifications"}
                  onClick={(e) => setBellAnchor(e.currentTarget)}
                  sx={{
                    width: 38,
                    height: 38,
                    color: "var(--mui-palette-text-primary)",
                    "&:hover": { bgcolor: "var(--mui-palette-action-hover)" },
                  }}
                >
                  <Badge
                    color="error"
                    max={99}
                    badgeContent={bellTotal}
                    sx={{ "& .MuiBadge-badge": { fontSize: "0.625rem", height: 17, minWidth: 17, px: 0.75 } }}
                  >
                    <NotificationsIcon sx={{ fontSize: 21 }} />
                  </Badge>
                </IconButton>
              </Tooltip>

              <Tooltip title="Settings">
                <IconButton
                  aria-label="Settings"
                  onClick={() => router.push("/settings")}
                  sx={{
                    width: 38,
                    height: 38,
                    color: "var(--mui-palette-text-primary)",
                    "&:hover": { bgcolor: "var(--mui-palette-action-hover)" },
                  }}
                >
                  <SettingsIcon sx={{ fontSize: 20 }} />
                </IconButton>
              </Tooltip>

              <Tooltip title={user.email}>
                <IconButton
                  aria-label="Account menu"
                  onClick={(e) => setMenuAnchor(e.currentTarget)}
                  sx={{ p: 0.5, minWidth: 40, minHeight: 40 }}
                >
                  <Avatar
                    sx={{
                      width: 35,
                      height: 35,
                      bgcolor: "var(--mui-palette-primary-main)",
                      color: "var(--mui-palette-primary-contrastText)",
                      fontSize: "0.875rem",
                      fontWeight: 700,
                    }}
                  >
                    {user.name.slice(0, 1).toUpperCase()}
                  </Avatar>
                </IconButton>
              </Tooltip>
            </Box>

            <Popover
              anchorEl={bellAnchor}
              open={Boolean(bellAnchor)}
              onClose={() => setBellAnchor(null)}
              anchorOrigin={{ vertical: "bottom", horizontal: "right" }}
              transformOrigin={{ vertical: "top", horizontal: "right" }}
              slotProps={{
                paper: {
                  sx: {
                    mt: 2,
                    width: 340,
                    borderRadius: "14px",
                    p: 4,
                    border: "1px solid var(--mui-palette-divider)",
                    boxShadow: "0 18px 45px rgba(15, 23, 42, 0.14)",
                    bgcolor: "var(--mui-palette-background-paper)",
                  },
                },
              }}
            >
              <Typography variant="subtitle1" sx={{ fontWeight: 700, color: "var(--mui-palette-text-primary)" }}>
                Notifications
              </Typography>
              {anythingWaiting ? (
                <>
                  {newDemoRequests > 0 && (
                    <Box sx={{ mt: 2 }}>
                      <Typography variant="body2" sx={{ color: "var(--mui-palette-text-secondary)" }}>
                        {newDemoRequests} new demo request{newDemoRequests === 1 ? "" : "s"} waiting for a first call.
                      </Typography>
                      <Button
                        id="bell-open-demo-requests"
                        size="small"
                        variant="contained"
                        sx={{ mt: 2 }}
                        onClick={() => { setBellAnchor(null); router.push("/demo-requests?status=new"); }}
                      >
                        Open demo requests
                      </Button>
                    </Box>
                  )}
                  {deskCounts.badge > 0 && (
                    <Box sx={{ mt: newDemoRequests > 0 ? 3 : 2 }}>
                      {deskCounts.overdue > 0 && (
                        <Typography variant="body2" sx={{ color: "var(--mui-palette-error-main)", fontWeight: 600 }}>
                          {deskCounts.overdue} overdue
                        </Typography>
                      )}
                      {deskCounts.followUpsDue > 0 && (
                        <Typography variant="body2" sx={{ mt: 0.5, color: "var(--mui-palette-text-secondary)" }}>
                          {deskCounts.followUpsDue} follow-up{deskCounts.followUpsDue === 1 ? "" : "s"} due
                        </Typography>
                      )}
                      <Button
                        id="bell-open-desk"
                        size="small"
                        variant="contained"
                        sx={{ mt: 2 }}
                        onClick={() => { setBellAnchor(null); router.push("/tasks"); }}
                      >
                        Open Desk
                      </Button>
                    </Box>
                  )}
                </>
              ) : (
                <Typography variant="body2" sx={{ mt: 1.5, color: "var(--mui-palette-text-secondary)" }}>
                  You&rsquo;re all caught up.
                </Typography>
              )}
            </Popover>

            <Menu
              anchorEl={menuAnchor}
              open={Boolean(menuAnchor)}
              onClose={() => setMenuAnchor(null)}
              transformOrigin={{ horizontal: "right", vertical: "top" }}
              anchorOrigin={{ horizontal: "right", vertical: "bottom" }}
              slotProps={{
                paper: {
                  elevation: 0,
                  sx: {
                    overflow: "visible",
                    mt: 2,
                    minWidth: 240,
                    borderRadius: "10px",
                    border: "1px solid var(--mui-palette-divider)",
                    boxShadow: "var(--mui-customShadows-lg)",
                    bgcolor: "var(--mui-palette-background-paper)",
                  },
                },
              }}
            >
              <Box sx={{ px: 4, py: 2.5, display: "flex", alignItems: "center", gap: 2.5 }}>
                <Avatar
                  sx={{
                    width: 38,
                    height: 38,
                    bgcolor: "var(--mui-palette-primary-main)",
                    color: "var(--mui-palette-primary-contrastText)",
                    fontWeight: 700,
                  }}
                >
                  {user.name.slice(0, 1).toUpperCase()}
                </Avatar>
                <Box sx={{ minWidth: 0 }}>
                  <Typography variant="body2" noWrap sx={{ fontWeight: 600, color: "var(--mui-palette-text-primary)" }}>
                    {user.name}
                  </Typography>
                  <Typography variant="caption" noWrap sx={{ display: "block", color: "var(--mui-palette-text-secondary)" }}>
                    {user.email}
                  </Typography>
                </Box>
              </Box>
              <Divider sx={{ my: 1 }} />
              <MenuItem sx={{ py: 2, px: 4 }} onClick={() => { setMenuAnchor(null); router.push("/settings"); }}>
                <ListItemIcon><SettingsIcon fontSize="small" /></ListItemIcon>
                <ListItemText primary="Settings" />
              </MenuItem>
              <MenuItem sx={{ py: 2, px: 4 }} onClick={() => { setMenuAnchor(null); toggleMode(); }}>
                <ListItemIcon>{isDark ? <LightModeIcon fontSize="small" /> : <DarkModeIcon fontSize="small" />}</ListItemIcon>
                <ListItemText primary={isDark ? "Light mode" : "Dark mode"} />
              </MenuItem>
              <MenuItem sx={{ py: 2, px: 4 }} onClick={() => { setMenuAnchor(null); setChangingPassword(true); }}>
                <ListItemIcon><LockIcon fontSize="small" /></ListItemIcon>
                <ListItemText primary="Change password" />
              </MenuItem>
              <Box sx={{ p: 3, pt: 2 }}>
                <Button
                  variant="contained"
                  color="error"
                  size="small"
                  fullWidth
                  endIcon={<LogoutIcon />}
                  onClick={logout}
                  sx={{ borderRadius: "8px", fontWeight: 600 }}
                >
                  Logout
                </Button>
              </Box>
            </Menu>
          </Box>
        </Box>

        {/* Rounded content surface matching FactoOne's StyledMain */}
        <Box
          component="main"
          sx={{
            flexGrow: 1,
            width: "100%",
            bgcolor: "var(--fo-main-bg)",
            borderTopLeftRadius: { lg: "16px" },
            borderBottomLeftRadius: { lg: "16px" },
            px: { xs: 2.5, sm: 3, md: 4 },
            pt: { xs: 3, md: 4 },
            pb: { xs: 8, md: 10 },
            transition: "background-color 0.2s ease",
            boxShadow: isDark ? "none" : "0 0 0 1px var(--mui-palette-divider)",
          }}
        >
          <Box sx={{ width: "100%" }}>
            <CurrentUserProvider user={user}>{children}</CurrentUserProvider>
          </Box>
        </Box>
      </Box>
      {changingPassword && <ChangePasswordDialog onClose={() => setChangingPassword(false)} />}
      <IdleSignOut />
    </Box>
  );
}
