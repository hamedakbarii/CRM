import { FolderFileTypes } from "@/shared/constants/enums/folderFileTypes";

export interface ICreateUserBody {
  name: string;
  userName?: string;
  email?: string;
  password: string;
  phoneNumber?: string;
  picture?: {
    picture: string;
    pictureExtension: string;
    type: FolderFileTypes;
  };
   roles : number[] | null | undefined
}
