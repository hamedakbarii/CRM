import { Provider } from "react-redux";
import { CacheProvider } from "@emotion/react";
import { Toaster } from "react-hot-toast";
import { ThemeProvider } from "@mui/material/styles";
import RouteProvider from "./common/providers/routerProvider.tsx";
import { ConfirmProvider } from "./common/providers/confirm/confirmUI.tsx";
import { globalStore } from "./store";

import { rtlCache, theme } from "./config/theme.ts";
import "@/config/intereptor";

function App() {
  return (
    <CacheProvider value={rtlCache}>
      <ThemeProvider theme={theme}>
        <Provider store={globalStore}>
          <ConfirmProvider>
            <Toaster />
            <RouteProvider />
          </ConfirmProvider>
        </Provider>
      </ThemeProvider>
    </CacheProvider>
  );
}

export default App;
