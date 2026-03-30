import { User } from "@/shared/constants/enums";

interface IBasicMenu {
  id: number;
  title: string;
  submenu?: IBasicSubMenu[];
  icon?: any;
  show?: boolean;
  path?: string;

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

export { IBasicMenu, IBasicSubMenu };
