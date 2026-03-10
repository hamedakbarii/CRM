import { ICONS } from "@/shared/constants/icons";
import { IBasicMenu } from "../types";
import {
  EmployeeRoutes,
  EmployeeRoutesLabel,
} from "@/app/routes/privateRoutes/employee/types";

const menuItems: IBasicMenu[] = [
  {
    id: 1,
    title: "اطلاعات پایه",
    icon: <ICONS.BaseInfo />,
    show: true,
    submenu: [
      {
        id: 1,
        subTitle: EmployeeRoutesLabel[EmployeeRoutes.Tasks],
        path: EmployeeRoutes.Tasks,
        show: true,
      },
    ],
  },
  {
    id: 2,
    title: "کاربران",
    icon: <ICONS.User />,
    show: true,
    submenu: [
      {
        id: 1,
        subTitle: EmployeeRoutesLabel[EmployeeRoutes.Customers],
        path: EmployeeRoutes.Customers,
        show: true,
      },
    ],
  },
  {
    id: 3,
    title: "نامه نویسی",
    icon: <ICONS.Mail />,
    show: true,
    submenu: [
      {
        id: 1,
        subTitle: EmployeeRoutesLabel[EmployeeRoutes.CustomerNotes],
        path: EmployeeRoutes.CustomerNotes,
        show: true,
      },
      {
        id: 2,
        subTitle: EmployeeRoutesLabel[EmployeeRoutes.CustomerActivities],
        path: EmployeeRoutes.CustomerActivities,
        show: true,
      },
    ],
  },
];

export { menuItems };
