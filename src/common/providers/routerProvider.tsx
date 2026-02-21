import { createBrowserRouter, RouterProvider } from "react-router-dom";
import useRoutesDefinition from "../../constants/routes";

const RouteProvider = () => {
  const { routesDefinition } = useRoutesDefinition();
  const userIsLogin = false;

  const currentRoutes = userIsLogin ? "private" : "public";

  const router = createBrowserRouter([...routesDefinition[currentRoutes]]);

  return <RouterProvider router={router} />;
};

export default RouteProvider;
