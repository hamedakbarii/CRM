import { LoginPage } from "@/features/auth/ui/indext";
import { Navigate, RouteObject } from "react-router-dom";
import { PublicRoutes } from "./types";

export const publicRoutes: RouteObject[] = [
  {
    path: PublicRoutes.Login,
    element: <LoginPage />,
  },

  { path: "*", element: <Navigate to={PublicRoutes.Login} /> },
];
