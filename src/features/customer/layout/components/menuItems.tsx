import { ICONS } from "@/shared/constants/icons";
import { IBasicMenu } from "../types";
import {
  CustomerRoutes,
  CustomerRoutesLabel,
} from "@/app/routes/privateRoutes/customer/types";

const menuItems: IBasicMenu[] = [
  // {
  //   id: 1,
  //   title: "درخواست",
  //   icon: <ICONS.Edit />,
  //   show: true,
  //   submenu: [
  //     {
  //       id: 1,
  //       subTitle: CustomerRoutesLabel[CustomerRoutes.Tickets],
  //       path: CustomerRoutes.Tickets,
  //       show: true,
  //     },
  //   ],
  // },
  {
    id: 1,
    title: CustomerRoutesLabel[CustomerRoutes.Tickets],
    icon: <ICONS.Ticket />,
    path: CustomerRoutes.Tickets,
    show: true,
  },
  {
    id: 2,
    title: CustomerRoutesLabel[CustomerRoutes.Tasks],
    icon: <ICONS.Task />,
    path: CustomerRoutes.Tasks,
    show: true,
  },
];

export { menuItems };
