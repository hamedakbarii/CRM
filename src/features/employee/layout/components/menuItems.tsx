import { ICONS } from "@/shared/constants/icons";
import { IBasicMenu } from "../types";
import {
  EmployeeRoutes,
  EmployeeRoutesLabel,
} from "@/app/routes/privateRoutes/employee/types";

const menuItems: IBasicMenu[] = [
  {
    id: 1,
    title: EmployeeRoutesLabel[EmployeeRoutes.Tasks],
    icon: <ICONS.Task />,
    path: EmployeeRoutes.Tasks,
    show: true,
  },
  {
    id: 2,
    title: EmployeeRoutesLabel[EmployeeRoutes.Customers],
    icon: <ICONS.User />,
    path: EmployeeRoutes.Customers,
    show: true,
  },
  {
    id: 3,
    title: EmployeeRoutesLabel[EmployeeRoutes.CustomerNotes],
    icon: <ICONS.Mail />,
    path: EmployeeRoutes.CustomerNotes,
    show: true,
  },
  {
    id: 10,
    title: EmployeeRoutesLabel[EmployeeRoutes.NoteManagement],
    icon: <ICONS.Description />,
    path: EmployeeRoutes.NoteManagement,
    show: true,
  },
  {
    id: 4,
    title: EmployeeRoutesLabel[EmployeeRoutes.CustomerActivities],
    icon: <ICONS.Activity />,
    path: EmployeeRoutes.CustomerActivities,
    show: true,
  },
  {
    id: 5,
    title: EmployeeRoutesLabel[EmployeeRoutes.Tickets],
    icon: <ICONS.Ticket />,
    path: EmployeeRoutes.Tickets,
    show: true,
  },
  {
    id: 6,
    title: EmployeeRoutesLabel[EmployeeRoutes.SalesProspect],
    icon: <ICONS.Flower2 />,
    path: EmployeeRoutes.SalesProspect,
    show: true,
  },
  {
    id: 7,
    title: EmployeeRoutesLabel[EmployeeRoutes.SalesOpportunity],
    icon: <ICONS.DollarSign />,
    path: EmployeeRoutes.SalesOpportunity,
    show: true,
  },
  {
    id: 8,
    title: EmployeeRoutesLabel[EmployeeRoutes.Accounts],
    icon: <ICONS.IdCard />,
    path: EmployeeRoutes.Accounts,
    show: true,
  },
  {
    id: 9,
    title: EmployeeRoutesLabel[EmployeeRoutes.Factors],
    icon: <ICONS.BaseInfo />,
    path: EmployeeRoutes.Factors,
    show: true,
  },
  {
    id: 11,
    title: EmployeeRoutesLabel[EmployeeRoutes.Reports],
    icon: <ICONS.BarChart />,
    path: EmployeeRoutes.Reports,
    show: true,
  },
];

export { menuItems };
