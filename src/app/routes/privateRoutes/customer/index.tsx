import { Suspense, lazy } from "react";
import { Navigate, RouteObject } from "react-router-dom";

import Error from "@/shared/ui/error";

import { TabProvider } from "@/app/providers/tabProvider";
const CustomerLayout = lazy(() => import("@/features/customer/layout"));
const CustomerHomePage = lazy(() => import("@/features/customer/pages/home"));
const TicketsPage = lazy(() => import("@/features/customer/pages/tickets/ui"));
const AddTicketForm = lazy(
  () => import("@/features/customer/pages/tickets/pages/new/ui"),
);
const AnswerTicketPage = lazy(
  () => import("@/features/customer/pages/tickets/pages/[ticketId]/ui"),
);
const TasksPage = lazy(() => import("@/features/customer/pages/tasks/ui"));

import { CustomerRoutes } from "./types";

const loadingFallback = <div>Loading...</div>; // Define your fallback UI

const customerRoutes: RouteObject[] = [
  {
    path: CustomerRoutes.Home,
    element: (
      <TabProvider>
        <Suspense fallback={loadingFallback}>
          <CustomerLayout />
        </Suspense>
      </TabProvider>
    ),
    errorElement: <Error />,
    children: [
      {
        path: CustomerRoutes.Home,
        element: (
          <Suspense fallback={loadingFallback}>
            <CustomerHomePage />
          </Suspense>
        ),
      },
      {
        path: CustomerRoutes.Tickets,
        element: (
          <Suspense fallback={loadingFallback}>
            <TicketsPage />
          </Suspense>
        ),
      },
      {
        path: CustomerRoutes.NewTicket,
        element: (
          <Suspense fallback={loadingFallback}>
            <AddTicketForm />
          </Suspense>
        ),
      },
      {
        path: CustomerRoutes.TicketsAnswer,
        element: (
          <Suspense fallback={loadingFallback}>
            <AnswerTicketPage />
          </Suspense>
        ),
      },
      {
        path: CustomerRoutes.Tasks,
        element: (
          <Suspense fallback={loadingFallback}>
            <TasksPage />
          </Suspense>
        ),
      },
    ],
  },

  { path: "*", element: <Navigate to="/" /> },
];

export { customerRoutes };
