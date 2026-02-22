import { createBrowserRouter, RouterProvider } from "react-router-dom";
import useRoutesDefinition from "../../constants/routes";
import { useAppSelector } from "@/hooks/useAppSelector";

const RouteProvider = () => {
  const { routesDefinition } = useRoutesDefinition();
  const userIsLogin = useAppSelector((store) => store.user.token);

  const currentRoutes = userIsLogin ? "private" : "public";

  const router = createBrowserRouter([...routesDefinition[currentRoutes]]);

  return <RouterProvider router={router} />;
};

export default RouteProvider;
