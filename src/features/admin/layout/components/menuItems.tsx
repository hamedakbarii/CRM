import { ICONS } from "@/shared/constants/icons";
import { User } from "@/shared/constants/enums";
import { IBasicMenu } from "../types";
import {
  AdminRoutes,
  AdminRoutesLabel,
} from "@/app/routes/privateRoutes/admin/types";

const menuItems: IBasicMenu[] = [
  {
    id: 1,
    title: "اطلاعات پایه",
    icon: <ICONS.BaseInfo />,
    show: true,
    submenu: [
      {
        id: 1,
        subTitle: AdminRoutesLabel[AdminRoutes.Contracts],
        path: AdminRoutes.Contracts,
        show: true,
      },
      {
        id: 2,
        subTitle: AdminRoutesLabel[AdminRoutes.Products],
        path: AdminRoutes.Products,
        show: true,
      },
      {
        id: 3,
        subTitle: AdminRoutesLabel[AdminRoutes.TaskBoards],
        path: AdminRoutes.TaskBoards,
        show: true,
      },
      {
        id: 4,
        subTitle: AdminRoutesLabel[AdminRoutes.Tasks],
        path: AdminRoutes.Tasks,
        show: true,
      },
      {
        id: 4,
        subTitle: AdminRoutesLabel[AdminRoutes.TaskLabels],
        path: AdminRoutes.TaskLabels,
        show: true,
      },
      {
        id: 5,
        subTitle: AdminRoutesLabel[AdminRoutes.Groups],
        path: AdminRoutes.Groups,
        show: true,
      },
      {
        id: 6,
        subTitle: AdminRoutesLabel[AdminRoutes.Inventories],
        path: AdminRoutes.Inventories,
        show: true,
      },
      {
        id: 7,
        subTitle: AdminRoutesLabel[AdminRoutes.Reports],
        path: AdminRoutes.Reports,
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
        subTitle: AdminRoutesLabel[AdminRoutes.Users],
        path: AdminRoutes.Users,
        show: true,
      },
      {
        id: 2,
        subTitle: AdminRoutesLabel[AdminRoutes.Employees],
        path: AdminRoutes.Employees,
        show: true,
      },
      {
        id: 3,
        subTitle: AdminRoutesLabel[AdminRoutes.Customers],
        path: AdminRoutes.Customers,
        show: true,
      },
    ],
  },
  {
    id: 3,
    title: "تنظیمات",
    icon: <ICONS.Settings />,
    show: true,
    submenu: [
      // {
      //   id: 1,
      //   subTitle: AdminRoutesLabel[AdminRoutes.ProductsAndServices],
      //   path: AdminRoutes.ProductsAndServices,
      //   show: true,
      // },
      // {
      //   id: 2,
      //   subTitle: AdminRoutesLabel[AdminRoutes.ProductAndServiceCategories],
      //   path: AdminRoutes.ProductAndServiceCategories,
      //   show: true,
      // },
      {
        id: 3,
        subTitle: AdminRoutesLabel[AdminRoutes.OtherSettings],
        path: AdminRoutes.OtherSettings,
        show: true,
      },
      {
        id: 3,
        subTitle: AdminRoutesLabel[AdminRoutes.Voip],
        path: AdminRoutes.Voip,
        show: true,
      },
      {
        id: 7,
        subTitle: AdminRoutesLabel[AdminRoutes.VoipConnectionSettings],
        path: AdminRoutes.VoipConnectionSettings,
        show: true,
        allowedUserTypes: [User.Admin],
      },
      {
        id: 6,
        subTitle: AdminRoutesLabel[AdminRoutes.VoipSettings],
        path: AdminRoutes.VoipSettings,
        show: true,
        allowedUserTypes: [User.SuperAdmin],
      },
      {
        id: 4,
        subTitle: AdminRoutesLabel[AdminRoutes.RoleBuilder],
        path: AdminRoutes.RoleBuilder,
        show: true,
      },
      {
        id: 5,
        subTitle: AdminRoutesLabel[AdminRoutes.AccessSettings],
        path: AdminRoutes.AccessSettings,
        show: true,
      },
    ],
  },
];

export { menuItems };
