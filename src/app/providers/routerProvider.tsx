import { createBrowserRouter, RouterProvider } from "react-router-dom";

import { useAppSelector } from "@/app/store/hooks/useAppSelector";
import { useAuthTokenExpirySync } from "@/shared/hooks/useAuthTokenExpirySync";

import useRoutesDefinition from "@/app/routes";
import { useIdleSession } from "@/shared/hooks/useIdleSession";

const RouteProvider = () => {
  const { routesDefinition } = useRoutesDefinition();
  const userToken = useAppSelector((store) => store.user.token);
  const userIsLogin = !!userToken?.token;

  const currentRoutes = userIsLogin ? "private" : "public";
  // console.log('userIsLogin==>', userIsLogin);

  const router = createBrowserRouter(routesDefinition[currentRoutes]);

  useAuthTokenExpirySync({});

  useIdleSession({
    timeoutMinutes: 60,
    enabled: userIsLogin,
  });


  return <RouterProvider router={router} />;
};

export default RouteProvider;
