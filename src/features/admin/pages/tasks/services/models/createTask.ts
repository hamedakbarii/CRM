import { FolderFileTypes } from "@/shared/constants/enums/folderFileTypes";
import { Priority } from "@/shared/constants/enums/priority";
import { TaskStatus } from "@/shared/constants/enums/taskStatus";
import { TaskTypes } from "@/shared/constants/enums/taskType";

export interface ICreateTaskBody {
  title: string;
  taskStatus: TaskStatus;
  priority: Priority;
  taskBoardId: number;
  dueDate?: string;
  type: TaskTypes;
  taskLabelId: number[];
  customerIds?: number[];
  employeeId: number;
  description?: string;
  files?: {
    picture: string;
    pictureExtension: string;
    type: FolderFileTypes;
  }[];
}
