import { lazy, Suspense } from "react";
import { Navigate, RouteObject } from "react-router-dom";

import Error from "@/shared/ui/error";

import { TabProvider } from "@/app/providers/tabProvider";

const EmployeeLayout = lazy(() => import("@/features/employee/layout"));
const EmployeeHomePage = lazy(
  () => import("@/features/employee/pages/home/ui"),
);
const CustomersPage = lazy(() => import("@/shared/modules/customers/ui"));
const CustomerDetailsPage = lazy(
  () => import("@/shared/modules/customers/pages/details"),
);
const NewCustomerPage = lazy(
  () => import("@/shared/modules/customers/pages/new"),
);
const EditCustomerPage = lazy(
  () => import("@/shared/modules/customers/pages/[customerId]"),
);
const TasksPage = lazy(() => import("@/shared/modules/tasks/ui"));
const NewTaskPage = lazy(() => import("@/shared/modules/tasks/pages/new/ui"));
const EditTaskPage = lazy(
  () => import("@/shared/modules/tasks/pages/[taskId]/ui"),
);
const CustomerNotesPage = lazy(
  () => import("@/features/employee/pages/customerNotes"),
);
const NoteManagementPage = lazy(
  () => import("@/features/employee/pages/notes/ui"),
);
const CustomerActivitiesPage = lazy(
  () => import("@/features/employee/pages/customerActivity"),
);
const Tickets = lazy(
  () => import("@/features/employee/pages/tickets/ui/index"),
);
const AnswerTicketPage = lazy(
  () => import("@/features/employee/pages/tickets/pages/[ticketId]/ui"),
);
const NewTicket = lazy(
  () => import("@/features/employee/pages/tickets/pages/new/ui"),
);
const SalesProspect = lazy(
  () => import("@/features/employee/pages/SalesProspect/ui"),
);
const NewSalesProspect = lazy(
  () => import("@/features/employee/pages/SalesProspect/ui/components/add"),
);
const NewSalesProspectDetails = lazy(
  () => import("@/features/employee/pages/SalesProspect/pages/details/index"),
);
const ProductsAndServices = lazy(
  () => import("@/features/employee/pages/productsAndServices/ui"),
);
const ProductsAndServicesDetails = lazy(
  () => import("@/features/employee/pages/productsAndServices/pages/details"),
);
const SalesOpportunityPage = lazy(
  () => import("@/features/employee/pages/salesOpportunity/ui/index"),
);
const NewSalesOpportunity = lazy(
  () => import("@/features/employee/pages/salesOpportunity/pages/new"),
);
const SalesOpportunityDetails = lazy(
  () =>
    import("@/features/employee/pages/salesOpportunity/pages/details/index"),
);
const AccountsPage = lazy(
  () => import("@/features/employee/pages/accounts/ui"),
);
const NotificationsAndRemindersListPage = lazy(
  () => import("@/features/employee/pages/notificationsAndRemindersList/ui"),
);
const FactorsPage = lazy(() => import("@/features/employee/pages/factors/ui"));
const ReportsPage = lazy(() => import("@/features/employee/pages/reports/ui"));
const NewReportPage = lazy(
  () => import("@/features/employee/pages/reports/ui/pages/new/ui"),
);
const ReportDetailsPage = lazy(
  () => import("@/features/employee/pages/reports/ui/pages/[reportId]/ui"),
);

import { EmployeeRoutes } from "./types";
import { CustomerActivitiesProvider } from "@/shared/modules/customerActivities/ui/context";
import { TicketsProvider } from "@/features/employee/pages/tickets/ui/context";
import { CustomersProvider } from "@/shared/modules/customers/ui/context";
import { SalesProspectProvider } from "@/features/employee/pages/SalesProspect/ui/context";
import ProductsAndServicesCategories from "@/features/employee/pages/SalesProspect/pages/category/ui";
import { SalesOpportunityProvider } from "@/features/employee/pages/salesOpportunity/ui/context";
import { AccountsProvider } from "@/features/employee/pages/accounts/ui/context";
import { ProductsAndServicesOpportunityProvider } from "@/features/employee/pages/salesOpportunity/pages/details/components/productsAndServices/ui/context";

const loadingFallback = <div>Loading...</div>;

const employeeRoutes: RouteObject[] = [
  {
    path: EmployeeRoutes.Home,
    element: (
      <TabProvider>
        <CustomerActivitiesProvider>
          <Suspense fallback={loadingFallback}>
            <EmployeeLayout />
          </Suspense>
        </CustomerActivitiesProvider>
      </TabProvider>
    ),
    errorElement: <Error />,
    children: [
      {
        path: EmployeeRoutes.Home,
        element: (
          <Suspense fallback={loadingFallback}>
            <EmployeeHomePage />
          </Suspense>
        ),
      },
      {
        path: EmployeeRoutes.Customers,
        element: (
          <Suspense fallback={loadingFallback}>
            <CustomersPage />
          </Suspense>
        ),
      },
      {
        path: EmployeeRoutes.CustomerDetails,
        element: (
          <Suspense fallback={loadingFallback}>
            <CustomerDetailsPage />
          </Suspense>
        ),
      },
      {
        path: EmployeeRoutes.NewCustomer,
        element: (
          <Suspense fallback={loadingFallback}>
            <NewCustomerPage />
          </Suspense>
        ),
      },
      {
        path: EmployeeRoutes.EditCustomer,
        element: (
          <Suspense fallback={loadingFallback}>
            <EditCustomerPage />
          </Suspense>
        ),
      },
      {
        path: EmployeeRoutes.Tasks,
        element: (
          <Suspense fallback={loadingFallback}>
            <TasksPage />
          </Suspense>
        ),
      },
      {
        path: EmployeeRoutes.NewTask,
        element: (
          <Suspense fallback={loadingFallback}>
            <NewTaskPage />
          </Suspense>
        ),
      },
      {
        path: EmployeeRoutes.EditTask,
        element: (
          <Suspense fallback={loadingFallback}>
            <EditTaskPage />
          </Suspense>
        ),
      },
      {
        path: EmployeeRoutes.CustomerNotes,
        element: (
          <Suspense fallback={loadingFallback}>
            <CustomerNotesPage />
          </Suspense>
        ),
      },
      {
        path: EmployeeRoutes.NoteManagement,
        element: (
          <Suspense fallback={loadingFallback}>
            <NoteManagementPage />
          </Suspense>
        ),
      },
      {
        path: EmployeeRoutes.CustomerActivities,
        element: (
          <Suspense fallback={loadingFallback}>
            <CustomerActivitiesPage />
          </Suspense>
        ),
      },
      {
        path: EmployeeRoutes.Tickets,
        element: (
          <Suspense fallback={loadingFallback}>
            <CustomersProvider>
              <Tickets />
            </CustomersProvider>
          </Suspense>
        ),
      },
      {
        path: EmployeeRoutes.TicketsAnswer,
        element: (
          <TicketsProvider>
            <Suspense fallback={loadingFallback}>
              <AnswerTicketPage />
            </Suspense>
          </TicketsProvider>
        ),
      },
      {
        path: EmployeeRoutes.NewTicket,
        element: (
          <TicketsProvider>
            <Suspense fallback={loadingFallback}>
              <NewTicket />
            </Suspense>
          </TicketsProvider>
        ),
      },
      {
        path: EmployeeRoutes.SalesProspect,
        element: (
          <SalesProspectProvider>
            <Suspense fallback={loadingFallback}>
              <SalesProspect />
            </Suspense>
          </SalesProspectProvider>
        ),
      },
      {
        path: EmployeeRoutes.NewSalesProspect,
        element: (
          <SalesProspectProvider>
            <Suspense fallback={loadingFallback}>
              <NewSalesProspect />
            </Suspense>
          </SalesProspectProvider>
        ),
      },
      {
        path: EmployeeRoutes.SalesProspectDetails,
        element: (
          <SalesProspectProvider>
            <Suspense fallback={loadingFallback}>
              <NewSalesProspectDetails />
            </Suspense>
          </SalesProspectProvider>
        ),
      },
      {
        path: EmployeeRoutes.ProductsAndServices,
        element: (
          <Suspense fallback={loadingFallback}>
            <ProductsAndServices />
          </Suspense>
        ),
      },
      {
        path: EmployeeRoutes.ProductsAndServicesDetails,
        element: (
          <Suspense fallback={loadingFallback}>
            <ProductsAndServicesDetails />
          </Suspense>
        ),
      },
      {
        path: EmployeeRoutes.ProductsAndServicesCategories,
        element: (
          <Suspense fallback={loadingFallback}>
            <ProductsAndServicesCategories />
          </Suspense>
        ),
      },
      {
        path: EmployeeRoutes.SalesOpportunity,
        element: (
          <Suspense fallback={loadingFallback}>
            <SalesOpportunityProvider>
              <SalesOpportunityPage />
            </SalesOpportunityProvider>
          </Suspense>
        ),
      },
      {
        path: EmployeeRoutes.NewSalesOpportunity,
        element: (
          <Suspense fallback={loadingFallback}>
            <SalesOpportunityProvider>
              <NewSalesOpportunity />
            </SalesOpportunityProvider>
          </Suspense>
        ),
      },
      {
        path: EmployeeRoutes.SalesOpportunityDetails,
        element: (
          <Suspense fallback={loadingFallback}>
            <SalesOpportunityProvider>
              <ProductsAndServicesOpportunityProvider>
                <SalesOpportunityDetails />
              </ProductsAndServicesOpportunityProvider>
            </SalesOpportunityProvider>
          </Suspense>
        ),
      },
      {
        path: EmployeeRoutes.Accounts,
        element: (
          <Suspense fallback={loadingFallback}>
            <AccountsProvider>
              <AccountsPage />
            </AccountsProvider>
          </Suspense>
        ),
      },
      {
        path: EmployeeRoutes.NotificationsAndRemindersListPage,
        element: (
          <Suspense fallback={loadingFallback}>
            <NotificationsAndRemindersListPage />
          </Suspense>
        ),
      },
      {
        path: EmployeeRoutes.Factors,
        element: (
          <Suspense fallback={loadingFallback}>
            <FactorsPage />
          </Suspense>
        ),
      },
      {
        path: EmployeeRoutes.Reports,
        element: (
          <Suspense fallback={loadingFallback}>
            <ReportsPage ownOnly />
          </Suspense>
        ),
      },
      {
        path: EmployeeRoutes.NewReport,
        element: (
          <Suspense fallback={loadingFallback}>
            <NewReportPage />
          </Suspense>
        ),
      },
      {
        path: EmployeeRoutes.ReportDetails,
        element: (
          <Suspense fallback={loadingFallback}>
            <ReportDetailsPage />
          </Suspense>
        ),
      },
    ],
  },

  { path: "*", element: <Navigate to="/" /> },
];

export { employeeRoutes };
