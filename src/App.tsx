import { Provider } from "react-redux";
import { CacheProvider } from "@emotion/react";
import { Toaster } from "react-hot-toast";
import { ThemeProvider } from "@mui/material/styles";

import RouteProvider from "@/app/providers/routerProvider";
import { ConfirmProvider } from "@/app/providers/confirm/confirmUI";
import { globalStore } from "@/app/store";

import { rtlCache, theme } from "@/app/config/theme.ts";
// import { VoipProvider } from "./app/providers/VoipProvider";

function App() {
  return (
    <CacheProvider value={rtlCache}>
      <ThemeProvider theme={theme}>
        <Provider store={globalStore}>
          <ConfirmProvider>
            {/* <VoipProvider> */}
            <Toaster />
            {/* </VoipProvider> */}
            <RouteProvider />
          </ConfirmProvider>
        </Provider>
      </ThemeProvider>
    </CacheProvider>
  );
}

export default App;
