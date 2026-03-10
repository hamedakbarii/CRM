import { FolderFileTypes } from "@/shared/constants/enums/folderFileTypes";
import { JobPosition } from "@/shared/constants/enums/jobPosition";

export interface ICreateEmployeeBody {
  name: string;
  email?: string;
  password: string;
  phoneNumber?: string;
  userName?: string;
  picture?: {
    picture: string;
    pictureExtension: string;
    type: FolderFileTypes;
  };
  position: JobPosition[];
}
