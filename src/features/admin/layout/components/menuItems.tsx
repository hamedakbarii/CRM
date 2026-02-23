import { ICONS } from "@/constants/icons";
import { IBasicMenu } from "../types";
import { AdminRoutesName } from "@/constants/routes/privateRoutes/admin/types/routesName,";

const menuItems: IBasicMenu[] = [
  {
    id: 1,
    title: "کاربران",
    icon: <ICONS.BaseInfo />,
    show: true,
    submenu: [
      {
        id: 1,
        subTitle: "کارمندان",
        path: AdminRoutesName.Home,
        show: true,
      },
    ],
  },
];

export { menuItems };
