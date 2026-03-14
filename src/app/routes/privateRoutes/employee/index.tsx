import { Navigate, RouteObject } from "react-router-dom";

import Error from "@/shared/ui/error";

import { TabProvider } from "@/app/providers/tabProvider";
import EmployeeLayout from "@/features/employee/layout";
import EmployeeHomePage from "@/features/employee/pages/home/ui";
import CustomersPage from "@/features/admin/pages/customers/ui";
import CustomerDetailsPage from "@/features/admin/pages/customers/pages/details";
import NewCustomerPage from "@/features/admin/pages/customers/pages/new";
import EditCustomerPage from "@/features/admin/pages/customers/pages/[customerId]";
import TasksPage from "@/features/admin/pages/tasks/ui";
import NewTaskPage from "@/features/admin/pages/tasks/pages/new/ui";
import EditTaskPage from "@/features/admin/pages/tasks/pages/[taskId]/ui";
import CustomerNotesPage from "@/features/employee/pages/customerNotes";
import CustomerActivitiesPage from "@/features/employee/pages/customerActivity";

import { EmployeeRoutes } from "./types";

const employeeRoutes: RouteObject[] = [
  {
    path: EmployeeRoutes.Home,
    element: (
      <TabProvider>
        <EmployeeLayout />
      </TabProvider>
    ),
    errorElement: <Error />,
    children: [
      { path: EmployeeRoutes.Home, element: <EmployeeHomePage /> },
      { path: EmployeeRoutes.Customers, element: <CustomersPage /> },
      {
        path: EmployeeRoutes.CustomerDetails,
        element: <CustomerDetailsPage />,
      },
      { path: EmployeeRoutes.NewCustomer, element: <NewCustomerPage /> },
      { path: EmployeeRoutes.EditCustomer, element: <EditCustomerPage /> },
      {
        path: EmployeeRoutes.Tasks,
        element: <TasksPage />,
      },
      {
        path: EmployeeRoutes.NewTask,
        element: <NewTaskPage />,
      },
      {
        path: EmployeeRoutes.EditTask,
        element: <EditTaskPage />,
      },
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
