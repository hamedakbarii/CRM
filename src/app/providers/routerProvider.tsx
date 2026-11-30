import { useMemo } from "react";
import { createBrowserRouter, RouterProvider } from "react-router-dom";

import { useAppSelector } from "@/app/store/hooks/useAppSelector";
import { User } from "@/shared/constants/enums";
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
  const { token: userToken, userType } = useAppSelector(
    (store) => store.user,
  );

  const hasValidToken = Boolean(
    userToken?.token &&
    parseExpireDate(userToken.expireDate) !== null &&
    parseExpireDate(userToken.expireDate)! > Date.now(),
  );

  // تا زمانی که محل کار/نقش انتخاب نشده، مسیرهای عمومی و مدال لاگین حفظ میشوند.
  const hasSelectedWorkplace =
    userType !== undefined && userType !== User.None;
  const userIsLogin = hasValidToken && hasSelectedWorkplace;

  const currentRoutes = userIsLogin ? "private" : "public";

  const { public: publicRoutes, private: privateRoutes } = routesDefinition;
  const router = useMemo(
    () =>
      createBrowserRouter(
        currentRoutes === "private" ? privateRoutes : publicRoutes,
      ),
    [currentRoutes, publicRoutes, privateRoutes],
  );

  useAuthTokenExpirySync({});

  useIdleSession({
    timeoutMinutes: 60,
    enabled: userIsLogin,
  });

  return <RouterProvider router={router} />;
};

export default RouteProvider;
