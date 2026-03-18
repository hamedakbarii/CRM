import { lazy } from "react";
import { Navigate, RouteObject } from "react-router-dom";

const LoginPage = lazy(() => import("@/features/auth/ui/indext"));

import { PublicRoutes } from "./types";

export const publicRoutes: RouteObject[] = [
  {
    path: PublicRoutes.Login,
    element: <LoginPage />,
  },

  { path: "*", element: <Navigate to={PublicRoutes.Login} /> },
];
