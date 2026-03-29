import { FolderFileTypes } from "@/shared/constants/enums/folderFileTypes";

export interface ICreateTicketBody {
  title: string;
  description: string;
  contractSupportId: number;
  file?: {
    picture: string;
    pictureExtension: string;
    type: FolderFileTypes;
  }[];
}
