import { ICONS } from "@/shared/constants/icons";
import { IBasicMenu } from "../types";
import {
  AdminRoutes,
  AdminRoutesLabel,
} from "@/app/routes/privateRoutes/admin/types";

const menuItems: IBasicMenu[] = [
  {
    id: 1,
    title: "کاربران",
    icon: <ICONS.BaseInfo />,
    show: true,
    submenu: [
      {
        id: 1,
        subTitle: AdminRoutesLabel[AdminRoutes.Employees],
        path: AdminRoutes.Employees,
        show: true,
      },
      {
        id: 2,
        subTitle: AdminRoutesLabel[AdminRoutes.Customers],
        path: AdminRoutes.Customers,
        show: true,
      },
    ],
  },
];

export { menuItems };
