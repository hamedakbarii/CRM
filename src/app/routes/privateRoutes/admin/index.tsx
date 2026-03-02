import { Navigate, RouteObject } from "react-router-dom";

import Error from "@/shared/ui/error";

import AdminLayout from "@/features/admin/layout";
import AdminHomePage from "@/features/admin/pages/home";
import UsersPage from "@/features/admin/pages/users/ui";
import EmployeesPage from "@/features/admin/pages/employees/ui";
import CustomerPage from "@/features/admin/pages/customers/pages/customer";
import CustomersPage from "@/features/admin/pages/customers/ui";
import ContractsPage from "@/features/admin/pages/contracts/ui";
import ProductsPage from "@/features/admin/pages/products/ui";
import TaskBoardsPage from "@/features/admin/pages/taskBoard/ui";
import TaskBoardContributersPage from "@/features/admin/pages/taskBoard/pages/contributers/ui";
import TasksPage from "@/features/admin/pages/taskBoard/pages/tasks/ui";

import { AdminRoutes } from "./types";

const adminRoutes: RouteObject[] = [
  {
    path: AdminRoutes.Home,
    element: <AdminLayout />,
    errorElement: <Error />,
    children: [
      { path: AdminRoutes.Home, element: <AdminHomePage /> },
      { path: AdminRoutes.Users, element: <UsersPage /> },
      { path: AdminRoutes.Employees, element: <EmployeesPage /> },
      { path: AdminRoutes.Customers, element: <CustomersPage /> },
      { path: AdminRoutes.Customer, element: <CustomerPage /> },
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
    ],
  },

  { path: "*", element: <Navigate to="/" /> },
];

export { adminRoutes };
