"use client";
import { useState } from "react";
import Image from "next/image";
import { useRouter, useSearchParams } from "next/navigation";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import Alert from "@mui/material/Alert";
import Box from "@mui/material/Box";
import Button from "@mui/material/Button";
import CircularProgress from "@mui/material/CircularProgress";
import IconButton from "@mui/material/IconButton";
import InputAdornment from "@mui/material/InputAdornment";
import TextField from "@mui/material/TextField";
import Typography from "@mui/material/Typography";
import EmailIcon from "@mui/icons-material/EmailOutlined";
import LockIcon from "@mui/icons-material/LockOutlined";
import VisibilityIcon from "@mui/icons-material/VisibilityOutlined";
import VisibilityOffIcon from "@mui/icons-material/VisibilityOffOutlined";
import ReceiptIcon from "@mui/icons-material/ReceiptLongOutlined";
import PaymentsIcon from "@mui/icons-material/PaymentsOutlined";
import VerifiedIcon from "@mui/icons-material/VerifiedOutlined";
import BusinessIcon from "@mui/icons-material/BusinessOutlined";

const schema = z.object({
  email: z.string().trim().min(1, "Email is required").email("Enter a valid email"),
  password: z.string().min(1, "Password is required"),
});
type FormValues = z.infer<typeof schema>;

export function LoginForm() {
  const router = useRouter();
  const params = useSearchParams();
  const [error, setError] = useState<string | null>(null);
  const [showPassword, setShowPassword] = useState(false);
  const idle = params.get("reason") === "idle";
  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<FormValues>({ resolver: zodResolver(schema) });

  async function onSubmit(values: FormValues) {
    setError(null);
    try {
      const res = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(values),
      });
      if (!res.ok) {
        const data = await res.json().catch(() => null);
        setError(data?.error?.message ?? "Sign-in failed. Please try again.");
        return;
      }
      goNext();
    } catch {
      setError("Network error. Please check your connection and try again.");
    }
  }

  function goNext() {
    const next = params.get("next");
    router.replace(next && next.startsWith("/") && !next.startsWith("//") ? next : "/");
    router.refresh();
  }

  const features = [
    {
      icon: <ReceiptIcon />,
      title: "GST invoices",
      text: "Raise, issue and track GST invoices against every sale.",
      bg: "rgba(59, 130, 246, 0.2)",
      color: "#60a5fa",
    },
    {
      icon: <PaymentsIcon />,
      title: "Payments & receivables",
      text: "See what is collected, due and overdue at a glance.",
      bg: "rgba(16, 185, 129, 0.2)",
      color: "#34d399",
    },
    {
      icon: <VerifiedIcon />,
      title: "Software licences",
      text: "Never miss a renewal across your entire client base.",
      bg: "rgba(168, 85, 247, 0.2)",
      color: "#c084fc",
    },
    {
      icon: <BusinessIcon />,
      title: "Client & task hub",
      text: "Manage demo requests, contacts and daily follow-ups.",
      bg: "rgba(249, 115, 22, 0.2)",
      color: "#fb923c",
    },
  ];

  return (
    <Box
      sx={{
        display: "flex",
        flexDirection: { xs: "column", md: "row" },
        minHeight: "100dvh",
        width: "100%",
        bgcolor: "var(--mui-palette-background-paper)",
      }}
    >
      {/* Left Side: Exact FactoOne dark mesh-gradient hero panel */}
      <Box
        sx={{
          display: { xs: "none", md: "flex" },
          flexDirection: "column",
          flex: 1,
          position: "relative",
          overflow: "hidden",
          justifyContent: "center",
          p: { md: 12, lg: 16, xl: 20 },
          bgcolor: "#0b0f17",
          color: "#FFFFFF",
        }}
      >
        {/* Decorative Neon Mesh Gradient Blobs */}
        <Box
          aria-hidden
          sx={{
            position: "absolute",
            top: -128,
            right: -128,
            width: 600,
            height: 600,
            borderRadius: "50%",
            opacity: 0.3,
            filter: "blur(120px)",
            bgcolor: "#ea580c",
            pointerEvents: "none",
          }}
        />
        <Box
          aria-hidden
          sx={{
            position: "absolute",
            bottom: -128,
            left: -128,
            width: 600,
            height: 600,
            borderRadius: "50%",
            opacity: 0.2,
            filter: "blur(120px)",
            bgcolor: "#3b82f6",
            pointerEvents: "none",
          }}
        />
        <Box
          aria-hidden
          sx={{
            position: "absolute",
            top: "50%",
            left: "50%",
            transform: "translate(-50%, -50%)",
            width: 600,
            height: 600,
            borderRadius: "50%",
            opacity: 0.1,
            filter: "blur(120px)",
            bgcolor: "#8b5cf6",
            pointerEvents: "none",
          }}
        />

        <Box sx={{ position: "relative", zIndex: 1, display: "flex", flexDirection: "column", maxWidth: 620 }}>
          <Box
            sx={{
              display: "inline-flex",
              alignItems: "center",
              alignSelf: "flex-start",
              px: 3,
              py: 1.5,
              mb: 8,
              borderRadius: "10px",
              bgcolor: "rgba(255, 255, 255, 0.94)",
            }}
          >
            <Image
              src="/dwaparedge-logo.png"
              alt="DwaparEdge CRM"
              width={1135}
              height={303}
              preload
              style={{ height: 34, width: "auto", display: "block" }}
            />
          </Box>

          <Typography
            variant="h1"
            sx={{
              fontWeight: 800,
              mb: 6,
              lineHeight: 1.1,
              letterSpacing: "-0.03em",
              color: "#FFFFFF !important",
              fontSize: "clamp(2.5rem, 3.8vw, 3.75rem)",
            }}
          >
            One Platform.
            <br />
            <Box
              component="span"
              sx={{
                background: "linear-gradient(90deg, #fb923c 0%, #ea580c 100%)",
                WebkitBackgroundClip: "text",
                WebkitTextFillColor: "transparent",
                backgroundClip: "text",
              }}
            >
              Total CRM Control.
            </Box>
          </Typography>

          <Box sx={{ display: "flex", flexDirection: "column", gap: 3.5, mt: 2 }}>
            {features.map((f) => (
              <Box
                key={f.title}
                sx={{
                  display: "flex",
                  alignItems: "flex-start",
                  gap: 4,
                  bgcolor: "rgba(11, 15, 23, 0.6)",
                  backdropFilter: "blur(12px)",
                  p: 4,
                  borderRadius: "16px",
                  border: "1px solid rgba(255, 255, 255, 0.1)",
                  transition: "border-color 0.25s ease, background-color 0.25s ease",
                  "&:hover": {
                    borderColor: "rgba(255, 255, 255, 0.25)",
                    bgcolor: "rgba(11, 15, 23, 0.8)",
                  },
                }}
              >
                <Box
                  sx={{
                    display: "flex",
                    justifyContent: "center",
                    alignItems: "center",
                    flexShrink: 0,
                    width: 48,
                    height: 48,
                    borderRadius: "12px",
                    bgcolor: f.bg,
                    color: f.color,
                  }}
                >
                  {f.icon}
                </Box>
                <Box sx={{ pt: 0.5 }}>
                  <Typography variant="subtitle1" sx={{ color: "#f1f5f9 !important", fontWeight: 600, lineHeight: 1.3, mb: 0.5 }}>
                    {f.title}
                  </Typography>
                  <Typography variant="body2" sx={{ color: "#94a3b8 !important", lineHeight: 1.4 }}>
                    {f.text}
                  </Typography>
                </Box>
              </Box>
            ))}
          </Box>
        </Box>
      </Box>

      {/* Right Side: Minimalist sign-in column matching FactoOne */}
      <Box
        sx={{
          display: "flex",
          flexDirection: "column",
          flex: 1,
          justifyContent: { xs: "flex-start", md: "center" },
          alignItems: { xs: "stretch", md: "center" },
          p: { xs: 0, md: 12 },
          bgcolor: "var(--mui-palette-background-paper)",
          position: "relative",
          zIndex: 2,
          minWidth: 0,
        }}
      >
        {/* Mobile dark brand band matching FactoOne's AuthPhoneBrand */}
        <Box className="fo-auth-brand">
          <Box
            sx={{
              display: "inline-flex",
              alignItems: "center",
              px: 2.5,
              py: 1,
              borderRadius: "8px",
              bgcolor: "rgba(255, 255, 255, 0.94)",
            }}
          >
            <Image
              src="/dwaparedge-logo.png"
              alt="DwaparEdge CRM"
              width={1135}
              height={303}
              preload
              style={{ height: 26, width: "auto", display: "block" }}
            />
          </Box>
          <Typography sx={{ color: "#FFFFFF !important", fontSize: "1.1rem", fontWeight: 700, lineHeight: 1.3, mt: 3 }}>
            Welcome back
          </Typography>
          <Typography sx={{ color: "rgba(255,255,255,0.72) !important", fontSize: "0.8125rem", lineHeight: 1.4, mt: 0.5 }}>
            Sign in with your staff account to continue.
          </Typography>
        </Box>

        <Box
          sx={{
            width: "100%",
            maxWidth: { xs: "none", md: 440 },
            display: "flex",
            flexDirection: "column",
            px: { xs: 5, md: 0 },
            py: { xs: 6, md: 0 },
          }}
        >
          <Box sx={{ display: { xs: "none", md: "flex" }, flexDirection: "column", gap: 3, mb: 10 }}>
            <Typography
              variant="h1"
              sx={{
                fontWeight: 900,
                letterSpacing: "-0.04em",
                fontSize: { md: "2.75rem", lg: "3.15rem" },
                lineHeight: 1.1,
                color: "var(--mui-palette-primary-main)",
              }}
            >
              Dwapar<Box component="span" sx={{ color: "#ea580c" }}>Edge</Box>
            </Typography>
            <Typography variant="body1" sx={{ color: "var(--mui-palette-text-secondary)", fontWeight: 500, fontSize: "1.05rem" }}>
              Sign in with your staff account to continue.
            </Typography>
          </Box>

          <Box component="form" noValidate onSubmit={handleSubmit(onSubmit)} sx={{ display: "flex", flexDirection: "column", gap: 5 }}>
            {idle && !error && (
              <Alert severity="info" sx={{ borderRadius: "8px" }}>
                You were signed out after 30 minutes of inactivity.
              </Alert>
            )}
            {error && (
              <Alert severity="error" sx={{ borderRadius: "8px" }}>
                {error}
              </Alert>
            )}

            <TextField
              label="Email address"
              type="email"
              placeholder="user@example.com"
              autoComplete="username"
              autoFocus
              fullWidth
              error={Boolean(errors.email)}
              helperText={errors.email?.message}
              slotProps={{
                input: {
                  startAdornment: (
                    <InputAdornment position="start">
                      <EmailIcon fontSize="small" />
                    </InputAdornment>
                  ),
                },
              }}
              {...register("email")}
            />

            <TextField
              label="Password"
              type={showPassword ? "text" : "password"}
              autoComplete="current-password"
              fullWidth
              error={Boolean(errors.password)}
              helperText={errors.password?.message}
              slotProps={{
                input: {
                  startAdornment: (
                    <InputAdornment position="start">
                      <LockIcon fontSize="small" />
                    </InputAdornment>
                  ),
                  endAdornment: (
                    <InputAdornment position="end">
                      <IconButton
                        size="small"
                        edge="end"
                        aria-label={showPassword ? "Hide password" : "Show password"}
                        onClick={() => setShowPassword((v) => !v)}
                        onMouseDown={(e) => e.preventDefault()}
                      >
                        {showPassword ? <VisibilityOffIcon fontSize="small" /> : <VisibilityIcon fontSize="small" />}
                      </IconButton>
                    </InputAdornment>
                  ),
                },
              }}
              {...register("password")}
            />

            <Button
              type="submit"
              variant="contained"
              color="primary"
              size="large"
              fullWidth
              disabled={isSubmitting}
              sx={{
                mt: 2,
                py: 3.5,
                borderRadius: "8px",
                fontWeight: 700,
                fontSize: "1rem",
                textTransform: "none",
                boxShadow: "none",
                "&:hover": { boxShadow: "var(--mui-customShadows-md)" },
              }}
              startIcon={isSubmitting ? <CircularProgress size={18} color="inherit" /> : undefined}
            >
              {isSubmitting ? "Signing in…" : "Sign in to account"}
            </Button>
          </Box>

          <Box
            sx={{
              display: { xs: "none", md: "block" },
              mt: 10,
              pt: 6,
              borderTop: "1px solid var(--mui-palette-divider)",
              textAlign: "center",
            }}
          >
            <Typography variant="caption" sx={{ color: "var(--mui-palette-text-secondary)", fontWeight: 500 }}>
              Trouble signing in? Ask an administrator to reset your password.
            </Typography>
          </Box>
        </Box>
      </Box>
    </Box>
  );
}
