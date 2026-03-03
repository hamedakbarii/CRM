import { ICONS } from "@/shared/constants/icons";
import { IBasicMenu } from "../types";
import {
  EmployeeRoutes,
  EmployeeRoutesLabel,
} from "@/app/routes/privateRoutes/employee/types";

const menuItems: IBasicMenu[] = [
  {
    id: 1,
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
