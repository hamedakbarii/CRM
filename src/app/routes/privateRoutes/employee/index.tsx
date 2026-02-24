import { Navigate, RouteObject } from "react-router-dom";

import EmployeeLayout from "@/features/employee/layout";
import { EmployeeHomePage } from "@/features/employee/pages/home";
import Error from "@/shared/ui/error";

import { EmployeeRoutes } from "./types";
import { CustomerNotesPage } from "@/features/employee/pages/customerNotes/ui";

const employeeRoutes: RouteObject[] = [
  {
    path: EmployeeRoutes.Home,
    Component: EmployeeLayout,
    errorElement: <Error />,
    children: [
      { path: EmployeeRoutes.Home, element: <EmployeeHomePage /> },
      {
        path: EmployeeRoutes.CustomerNotes,
        element: <CustomerNotesPage />,
      },
    ],
  },

  { path: "*", element: <Navigate to="/" /> },
];

export { employeeRoutes };
