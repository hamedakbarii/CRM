import { User } from "@/shared/constants/enums";

interface IBasicMenu {
  id: number;
  title: string;
  submenu?: IBasicSubMenu[];
  path?: string;
  icon?: any;
  show?: boolean;
}
interface IBasicSubMenu {
  id: number;
  subTitle: string;
  path?: string;
  key?: string;
  modalName?: string;
  allowedUserTypes?: User[] | undefined;
  show?: boolean;
  submenu?: IBasicSubMenu[];
}

interface ITabItems {
  title: string;
  path: string;
}

export { IBasicMenu, IBasicSubMenu, ITabItems };
