import { lazy, Suspense } from "react";
import { Navigate, RouteObject } from "react-router-dom";

import Error from "@/shared/ui/error";

import { TabProvider } from "@/app/providers/tabProvider";
import { AdminOnly, SuperAdminOnly } from "./roleGuards";

const AdminLayout = lazy(() => import("@/features/admin/layout"));
const AdminHomePage = lazy(() => import("@/features/admin/pages/home/ui"));
const UsersPage = lazy(() => import("@/features/admin/pages/users/ui"));
const EmployeesPage = lazy(() => import("@/features/admin/pages/employees/ui"));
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
const ContractsPage = lazy(() => import("@/features/admin/pages/contracts/ui"));
const ProductsPage = lazy(() => import("@/features/admin/pages/products/ui"));
const TaskBoardsPage = lazy(
  () => import("@/features/admin/pages/taskBoards/ui"),
);
const SupportAndContracts = lazy(
  () => import("@/features/admin/pages/supportAndContracts/ui"),
);
const TaskBoardContributersPage = lazy(
  () => import("@/features/admin/pages/taskBoards/pages/contributers/ui"),
);
const TasksPage = lazy(() => import("@/shared/modules/tasks/ui"));
const NewTaskPage = lazy(() => import("@/shared/modules/tasks/pages/new/ui"));
const EditTaskPage = lazy(
  () => import("@/shared/modules/tasks/pages/[taskId]/ui"),
);
const TaskLabelsPage = lazy(
  () => import("@/features/admin/pages/taskLabels/ui"),
);
const GroupsPage = lazy(() => import("@/features/admin/pages/groups/ui"));
const CustomerActivitiesPage = lazy(
  () => import("@/features/employee/pages/customerActivity"),
);
const ProductsAndServicesPage = lazy(
  () => import("@/features/admin/pages/productsAndServices/ui"),
);
const ProductsAndServicesDetailsPage = lazy(
  () => import("@/features/admin/pages/productsAndServices/pages/details"),
);
const ProductAndServiceCategories = lazy(
  () => import("@/features/admin/pages/productsAndServices/pages/category/ui"),
);
const WorkingHours = lazy(
  () => import("@/features/admin/pages/workingHours/ui"),
);
const InventoriesPage = lazy(
  () => import("@/features/admin/pages/Inventories/ui"),
);
const VoipPage = lazy(() => import("@/features/admin/pages/voip/ui"));
const VoipSettingsPage = lazy(
  () => import("@/features/admin/pages/voipSettings/ui"),
);
const VoipConnectionSettingsPage = lazy(
  () => import("@/features/admin/pages/voipConnectionSettings/ui"),
);
const RoleBuilderPage = lazy(
  () => import("@/features/admin/pages/roleBuilder/ui"),
);
const AccessSettingsPage = lazy(
  () => import("@/features/admin/pages/accessSettings/ui"),
);
const ReportsPage = lazy(() => import("@/features/employee/pages/reports/ui"));
const ReportDetailsPage = lazy(
  () => import("@/features/employee/pages/reports/ui/pages/[reportId]/ui"),
);

import { AdminRoutes } from "./types";
import { ProductsAndServiceCategoryProvider } from "@/features/admin/pages/productsAndServices/pages/category/ui/context";
import { SalesProspectProvider } from "@/features/employee/pages/SalesProspect/ui/context";
import { InventoriesProvider } from "@/features/admin/pages/Inventories/ui/context";

const loadingFallback = <div>Loading...</div>;

const adminRoutes: RouteObject[] = [
  {
    path: AdminRoutes.Home,
    element: (
      <TabProvider>
        <Suspense fallback={loadingFallback}>
          <AdminLayout />
        </Suspense>
      </TabProvider>
    ),
    errorElement: <Error />,
    children: [
      {
        path: AdminRoutes.Home,
        element: (
          <Suspense fallback={loadingFallback}>
            <AdminHomePage />
          </Suspense>
        ),
      },
      {
        path: AdminRoutes.Users,
        element: (
          <Suspense fallback={loadingFallback}>
            <UsersPage />
          </Suspense>
        ),
      },
      {
        path: AdminRoutes.SupportAndContracts,
        element: (
          <Suspense fallback={loadingFallback}>
            <SupportAndContracts />
          </Suspense>
        ),
      },
      {
        path: AdminRoutes.Employees,
        element: (
          <Suspense fallback={loadingFallback}>
            <EmployeesPage />
          </Suspense>
        ),
      },
      {
        path: AdminRoutes.Customers,
        element: (
          <Suspense fallback={loadingFallback}>
            <CustomersPage />
          </Suspense>
        ),
      },
      {
        path: AdminRoutes.CustomerDetails,
        element: (
          <Suspense fallback={loadingFallback}>
            <CustomerDetailsPage />
          </Suspense>
        ),
      },
      {
        path: AdminRoutes.NewCustomer,
        element: (
          <Suspense fallback={loadingFallback}>
            <NewCustomerPage />
          </Suspense>
        ),
      },
      {
        path: AdminRoutes.EditCustomer,
        element: (
          <Suspense fallback={loadingFallback}>
            <EditCustomerPage />
          </Suspense>
        ),
      },
      {
        path: AdminRoutes.Contracts,
        element: (
          <Suspense fallback={loadingFallback}>
            <ContractsPage />
          </Suspense>
        ),
      },
      {
        path: AdminRoutes.Products,
        element: (
          <Suspense fallback={loadingFallback}>
            <ProductsPage />
          </Suspense>
        ),
      },
      {
        path: AdminRoutes.TaskBoards,
        element: (
          <Suspense fallback={loadingFallback}>
            <TaskBoardsPage />
          </Suspense>
        ),
      },
      {
        path: AdminRoutes.TaskBoardContributers,
        element: (
          <Suspense fallback={loadingFallback}>
            <TaskBoardContributersPage />
          </Suspense>
        ),
      },
      {
        path: AdminRoutes.Tasks,
        element: (
          <Suspense fallback={loadingFallback}>
            <TasksPage />
          </Suspense>
        ),
      },
      {
        path: AdminRoutes.NewTask,
        element: (
          <Suspense fallback={loadingFallback}>
            <NewTaskPage />
          </Suspense>
        ),
      },
      {
        path: AdminRoutes.EditTask,
        element: (
          <Suspense fallback={loadingFallback}>
            <EditTaskPage />
          </Suspense>
        ),
      },
      {
        path: AdminRoutes.TaskLabels,
        element: (
          <Suspense fallback={loadingFallback}>
            <TaskLabelsPage />
          </Suspense>
        ),
      },
      {
        path: AdminRoutes.Groups,
        element: (
          <Suspense fallback={loadingFallback}>
            <GroupsPage />
          </Suspense>
        ),
      },
      {
        path: AdminRoutes.CustomerActivities,
        element: (
          <Suspense fallback={loadingFallback}>
            <CustomerActivitiesPage />
          </Suspense>
        ),
      },
      {
        path: AdminRoutes.ProductsAndServices,
        element: (
          <Suspense fallback={loadingFallback}>
            <SalesProspectProvider>
              <ProductsAndServicesPage />
            </SalesProspectProvider>
          </Suspense>
        ),
      },
      {
        path: AdminRoutes.ProductsAndServicesDetails,
        element: (
          <Suspense fallback={loadingFallback}>
            <ProductsAndServicesDetailsPage />
          </Suspense>
        ),
      },
      {
        path: AdminRoutes.ProductAndServiceCategories,
        element: (
          <Suspense fallback={loadingFallback}>
            <ProductsAndServiceCategoryProvider>
              <ProductAndServiceCategories />
            </ProductsAndServiceCategoryProvider>
          </Suspense>
        ),
      },
      {
        path: AdminRoutes.OtherSettings,
        element: (
          <Suspense fallback={loadingFallback}>
            <WorkingHours />
          </Suspense>
        ),
      },
      {
        path: AdminRoutes.Inventories,
        element: (
          <Suspense fallback={loadingFallback}>
            <InventoriesProvider>
              <InventoriesPage />
            </InventoriesProvider>
          </Suspense>
        ),
      },
      {
        path: AdminRoutes.Voip,
        element: (
          <Suspense fallback={loadingFallback}>
            <InventoriesProvider>
              <VoipPage />
            </InventoriesProvider>
          </Suspense>
        ),
      },
      {
        path: AdminRoutes.VoipSettings,
        element: (
          <SuperAdminOnly>
            <Suspense fallback={loadingFallback}>
              <VoipSettingsPage />
            </Suspense>
          </SuperAdminOnly>
        ),
      },
      {
        path: AdminRoutes.VoipConnectionSettings,
        element: (
          <AdminOnly>
            <Suspense fallback={loadingFallback}>
              <VoipConnectionSettingsPage />
            </Suspense>
          </AdminOnly>
        ),
      },
      {
        path: AdminRoutes.RoleBuilder,
        element: (
          <Suspense fallback={loadingFallback}>
            <RoleBuilderPage />
          </Suspense>
        ),
      },
      {
        path: AdminRoutes.AccessSettings,
        element: (
          <Suspense fallback={loadingFallback}>
            <AccessSettingsPage />
          </Suspense>
        ),
      },
      {
        path: AdminRoutes.Reports,
        element: (
          <Suspense fallback={loadingFallback}>
            <ReportsPage canAdd={false} />
          </Suspense>
        ),
      },
      {
        path: AdminRoutes.ReportDetails,
        element: (
          <Suspense fallback={loadingFallback}>
            <ReportDetailsPage isAdmin />
          </Suspense>
        ),
      },
    ],
  },

  { path: "*", element: <Navigate to="/" /> },
];

export { adminRoutes };
