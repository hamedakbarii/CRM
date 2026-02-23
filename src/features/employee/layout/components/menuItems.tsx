import { ICONS } from "@/constants/icons";
import { IBasicMenu } from "../types";
import { EmployeeRoutesName } from "@/constants/routes/privateRoutes/employee/types/routesName,";

const menuItems: IBasicMenu[] = [
  {
    id: 1,
    title: "کاربران",
    icon: <ICONS.User />,
    show: true,
    submenu: [
      // TODO: Remove Access to this page
      {
        id: 1,
        subTitle: "کارمندان",
        path: EmployeeRoutesName.Employees,
        show: true,
      },
    ],
  },
];

export { menuItems };
