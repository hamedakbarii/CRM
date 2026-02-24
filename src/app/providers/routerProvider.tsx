import { createBrowserRouter, RouterProvider } from "react-router-dom";

import { useAppSelector } from "@/app/store/hooks/useAppSelector";

import useRoutesDefinition from "@/app/routes";

const RouteProvider = () => {
  const { routesDefinition } = useRoutesDefinition();
  const userIsLogin = useAppSelector((store) => store.user.token);

  const currentRoutes = userIsLogin ? "private" : "public";

  const router = createBrowserRouter(routesDefinition[currentRoutes]);

  return <RouterProvider router={router} />;
};

export default RouteProvider;
