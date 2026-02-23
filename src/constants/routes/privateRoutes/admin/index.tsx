import { Navigate, RouteObject } from "react-router-dom";

import Error from "@/common/ui/error";

import AdminLayout from "@/features/admin/layout";
import { AdminHomePage } from "@/features/admin/pages/home";
import { EmployeesPage } from "@/features/admin/pages/employees/ui";

import { AdminRoutesName } from "./types/routesName,";

const adminRoutes: RouteObject[] = [
  {
    path: AdminRoutesName.Home,
    Component: AdminLayout,
    errorElement: <Error />,
    children: [
      { path: AdminRoutesName.Home, element: <AdminHomePage /> },
      { path: AdminRoutesName.Employees, element: <EmployeesPage /> },
    ],
  },

  { path: "*", element: <Navigate to="/" /> },
];

export { adminRoutes };
