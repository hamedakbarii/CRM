import { FolderFileTypes } from "@/shared/constants/enums/folderFileTypes";

export interface ICreateCustomerNoteBody {
  employeeId: number;
  customerId: number;
  content: string;
  file?: {
    picture: string;
    pictureExtension: string;
    type: FolderFileTypes;
  }[];
}
