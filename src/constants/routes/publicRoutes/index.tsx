import { LoginPage } from "@/features/auth/ui/indext";
import { Navigate } from "react-router-dom";

export const publicRoutes = [
  {
    path: "/login",
    element: <LoginPage />,
  },

  { path: "*", element: <Navigate to="/login" /> },
];
