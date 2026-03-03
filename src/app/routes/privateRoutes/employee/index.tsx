import { Navigate, RouteObject } from "react-router-dom";

import Error from "@/shared/ui/error";
import EmployeeLayout from "@/features/employee/layout";
import EmployeeHomePage from "@/features/employee/pages/home";
import CustomerNotesPage from "@/features/employee/pages/customerNotes";
import CustomerActivitiesPage from "@/features/employee/pages/customerActivity";

import { EmployeeRoutes } from "./types";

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
      {
        path: EmployeeRoutes.CustomerActivities,
        element: <CustomerActivitiesPage />,
      },
    ],
  },

  { path: "*", element: <Navigate to="/" /> },
];

export { employeeRoutes };
