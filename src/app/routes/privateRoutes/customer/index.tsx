import { Navigate, RouteObject } from "react-router-dom";

import Error from "@/shared/ui/error";

import CustomerLayout from "@/features/customer/layout";
import CustomerHomePage from "@/features/customer/pages/home";
import TicketsPage from "@/features/customer/pages/tickets/ui";

import { CustomerRoutes } from "./types";

const customerRoutes: RouteObject[] = [
  {
    path: CustomerRoutes.Home,
    element: <CustomerLayout />,
    errorElement: <Error />,
    children: [
      { path: CustomerRoutes.Home, element: <CustomerHomePage /> },
      { path: CustomerRoutes.Tickets, element: <TicketsPage /> },
    ],
  },

  { path: "*", element: <Navigate to="/" /> },
];

export { customerRoutes };
