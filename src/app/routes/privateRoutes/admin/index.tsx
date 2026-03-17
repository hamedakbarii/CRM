import { Navigate, RouteObject } from "react-router-dom";

import Error from "@/shared/ui/error";

import { TabProvider } from "@/app/providers/tabProvider";
import AdminLayout from "@/features/admin/layout";
import AdminHomePage from "@/features/admin/pages/home/ui";
import UsersPage from "@/features/admin/pages/users/ui";
import EmployeesPage from "@/features/admin/pages/employees/ui";
import CustomersPage from "@/shared/modules/customers/ui";
import CustomerDetailsPage from "@/shared/modules/customers/pages/details";
import NewCustomerPage from "@/shared/modules/customers/pages/new";
import EditCustomerPage from "@/shared/modules/customers/pages/[customerId]";
import ContractsPage from "@/features/admin/pages/contracts/ui";
import ProductsPage from "@/features/admin/pages/products/ui";
import TaskBoardsPage from "@/features/admin/pages/taskBoards/ui";
import TaskBoardContributersPage from "@/features/admin/pages/taskBoards/pages/contributers/ui";
import TasksPage from "@/shared/modules/tasks/ui";
import NewTaskPage from "@/shared/modules/tasks/pages/new/ui";
import EditTaskPage from "@/shared/modules/tasks/pages/[taskId]/ui";
import TaskLabelsPage from "@/features/admin/pages/taskLabels/ui";
import GroupsPage from "@/features/admin/pages/groups/ui";

import { AdminRoutes } from "./types";

const adminRoutes: RouteObject[] = [
  {
    path: AdminRoutes.Home,
    element: (
      <TabProvider>
        <AdminLayout />
      </TabProvider>
    ),
    errorElement: <Error />,
    children: [
      { path: AdminRoutes.Home, element: <AdminHomePage /> },
      { path: AdminRoutes.Users, element: <UsersPage /> },
      { path: AdminRoutes.Employees, element: <EmployeesPage /> },
      { path: AdminRoutes.Customers, element: <CustomersPage /> },
      { path: AdminRoutes.CustomerDetails, element: <CustomerDetailsPage /> },
      { path: AdminRoutes.NewCustomer, element: <NewCustomerPage /> },
      { path: AdminRoutes.EditCustomer, element: <EditCustomerPage /> },
      { path: AdminRoutes.Contracts, element: <ContractsPage /> },
      { path: AdminRoutes.Products, element: <ProductsPage /> },
      { path: AdminRoutes.TaskBoards, element: <TaskBoardsPage /> },
      {
        path: AdminRoutes.TaskBoardContributers,
        element: <TaskBoardContributersPage />,
      },
      {
        path: AdminRoutes.Tasks,
        element: <TasksPage />,
      },
      {
        path: AdminRoutes.NewTask,
        element: <NewTaskPage />,
      },
      {
        path: AdminRoutes.EditTask,
        element: <EditTaskPage />,
      },
      {
        path: AdminRoutes.TaskLabels,
        element: <TaskLabelsPage />,
      },
      {
        path: AdminRoutes.Groups,
        element: <GroupsPage />,
      },
    ],
  },

  { path: "*", element: <Navigate to="/" /> },
];

export { adminRoutes };
