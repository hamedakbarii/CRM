"use client";

import { createTheme } from "@mui/material/styles";
import createCache from "@emotion/cache";
import { prefixer } from "stylis";
import rtlPlugin from "stylis-plugin-rtl";
import { faIR } from "@mui/material/locale";

const theme = createTheme(
  {
    direction: "rtl",
    typography: {
      fontFamily: "Vazirmatn, sans-serif",
    },
    palette: {
      mode: "light",
      primary: {
        main: "#3b82f6",
        dark: "#1d4ed8",
        contrastText:"#f2f2f2"
      },
      secondary: {
        main: "#00c0d7",
        contrastText: "#fff",
      },
      success: {
        main: "#00a63e",
        contrastText: "#fff",
      },
      error: {
        main: "#ec003f",
        contrastText: "#fff",
      },
    },
    components: {
      MuiTooltip: {
        styleOverrides: {
          tooltip: ({ theme }) => ({
            backgroundColor: theme.palette.background.paper,
            color: theme.palette.text.primary,
            boxShadow: theme.shadows[1],
            fontSize: 14,
          }),
          arrow: ({ theme }) => ({
            color: theme.palette.background.paper,
          }),
        },
      },
    },
  },
  faIR
);

const rtlCache = createCache({
  key: "material-ui-rtl",
  stylisPlugins: [prefixer, rtlPlugin],
});
export { theme, rtlCache };
