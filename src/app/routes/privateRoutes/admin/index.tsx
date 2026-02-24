import { Navigate, RouteObject } from "react-router-dom";

import Error from "@/shared/ui/error";

import AdminLayout from "@/features/admin/layout";
import { AdminHomePage } from "@/features/admin/pages/home";
import { EmployeesPage } from "@/features/admin/pages/employees/ui";
import { CustomersPage } from "@/features/admin/pages/customers/ui";

import { AdminRoutes } from "./types";

const adminRoutes: RouteObject[] = [
  {
    path: AdminRoutes.Home,
    element: <AdminLayout />,
    errorElement: <Error />,
    children: [
      { path: AdminRoutes.Home, element: <AdminHomePage /> },
      { path: AdminRoutes.Employees, element: <EmployeesPage /> },
      { path: AdminRoutes.Customers, element: <CustomersPage /> },
    ],
  },

  { path: "*", element: <Navigate to="/" /> },
];

export { adminRoutes };
