import { createBrowserRouter, RouterProvider } from "react-router-dom";

import { useAppSelector } from "@/app/store/hooks/useAppSelector";
import { useAuthTokenExpirySync } from "@/shared/hooks/useAuthTokenExpirySync";

import useRoutesDefinition from "@/app/routes";
import { useIdleSession } from "@/shared/hooks/useIdleSession";

function parseExpireDate(expire: string | undefined | null): number | null {
  if (!expire) return null;

  const normalized = expire.replace(/(\.\d{3})\d+(Z|[+-]\d{2}:\d{2})$/, "$1$2");
  const t = Date.parse(normalized);
  return Number.isNaN(t) ? null : t;
}

const RouteProvider = () => {
  const { routesDefinition } = useRoutesDefinition();
  const userToken = useAppSelector((store) => store.user.token);

  const hasValidToken = Boolean(
    userToken?.token &&
    parseExpireDate(userToken.expireDate) !== null &&
    parseExpireDate(userToken.expireDate)! > Date.now(),
  );

  const userIsLogin = hasValidToken;

  const currentRoutes = userIsLogin ? "private" : "public";

  const router = createBrowserRouter(routesDefinition[currentRoutes]);

  useAuthTokenExpirySync({});

  useIdleSession({
    timeoutMinutes: 60,
    enabled: userIsLogin,
  });

  return <RouterProvider router={router} />;
};

export default RouteProvider;
