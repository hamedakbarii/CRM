import { ICONS } from "@/shared/constants/icons";
import { IBasicMenu } from "../types";
import {
  CustomerRoutes,
  CustomerRoutesLabel,
} from "@/app/routes/privateRoutes/customer/types";

const menuItems: IBasicMenu[] = [
  {
    id: 1,
    title: "درخواست",
    icon: <ICONS.Edit />,
    show: true,
    submenu: [
      {
        id: 1,
        subTitle: CustomerRoutesLabel[CustomerRoutes.Tickets],
        path: CustomerRoutes.Tickets,
        show: true,
      },
    ],
  },
];

export { menuItems };
