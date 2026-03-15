import { FolderFileTypes } from "@/shared/constants/enums/folderFileTypes";

export interface IAttachFileBody {
  taskId: number;
  picture: string;
  pictureExtension: string;
  type: FolderFileTypes;
}
