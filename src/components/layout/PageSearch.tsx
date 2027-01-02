"use client";
import { useMemo, useState } from "react";
import Autocomplete from "@mui/material/Autocomplete";
import InputAdornment from "@mui/material/InputAdornment";
import TextField from "@mui/material/TextField";
import SearchIcon from "@mui/icons-material/SearchRounded";
import { visibleNavGroups } from "./nav";

/** Quick jump to any page of the app styled to match FactoOne's GlobalSearch pill. */
export function PageSearch({ onNavigate, permissions }: { onNavigate: (href: string) => void; permissions: readonly string[] }) {
  const [input, setInput] = useState("");
  const options = useMemo(() => visibleNavGroups(permissions).flatMap((g) => g.items).filter((i) => i.ready), [permissions]);
  return (
    <Autocomplete
      size="small"
      options={options}
      value={null}
      inputValue={input}
      onInputChange={(_, v) => setInput(v)}
      getOptionLabel={(o) => o.label}
      onChange={(_, o) => { if (o) { setInput(""); onNavigate(o.href); } }}
      blurOnSelect
      clearOnBlur
      noOptionsText="No matching page"
      sx={{ width: { xs: 160, sm: 240, md: 300 } }}
      renderInput={(params) => (
        <TextField
          {...params}
          placeholder="Search pages…"
          slotProps={{
            ...params.slotProps,
            htmlInput: { ...params.slotProps.htmlInput, "aria-label": "Search pages" },
            input: {
              ...params.slotProps.input,
              startAdornment: (
                <InputAdornment position="start">
                  <SearchIcon sx={{ fontSize: 19, color: "var(--mui-palette-text-secondary)" }} />
                </InputAdornment>
              ),
            },
          }}
          sx={{
            "& .MuiOutlinedInput-root": {
              height: 38,
              borderRadius: "12px",
              fontSize: "0.84rem",
              bgcolor: "var(--mui-palette-background-paper)",
              transition: "border-color 0.2s ease, box-shadow 0.2s ease",
              "& fieldset": { borderWidth: 1, borderColor: "var(--mui-palette-divider)" },
              "&:hover fieldset": { borderColor: "var(--mui-palette-primary-main)" },
              "&.Mui-focused": {
                boxShadow: "0 0 0 3px var(--mui-palette-primary-lightOpacity)",
              },
              "&.Mui-focused fieldset": { borderColor: "var(--mui-palette-primary-main)", borderWidth: 1.5 },
            },
          }}
        />
      )}
    />
  );
}
