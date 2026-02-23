import { Navigate, RouteObject } from "react-router-dom";

import EmployeeLayout from "@/features/employee/layout";
import { EmployeeHomePage } from "@/features/employee/pages/home";
import Error from "@/common/ui/error";

import { EmployeeRoutesName } from "./types/routesName,";
import { EmployeesPage } from "@/features/admin/pages/employees/ui";

const employeeRoutes: RouteObject[] = [
  {
    path: EmployeeRoutesName.Home,
    Component: EmployeeLayout,
    errorElement: <Error />,
    children: [
      { path: EmployeeRoutesName.Home, element: <EmployeeHomePage /> },
      // TODO: Remove Access to this page
      { path: EmployeeRoutesName.Employees, element: <EmployeesPage /> },
    ],
  },

  { path: "*", element: <Navigate to="/" /> },
];

export { employeeRoutes };
