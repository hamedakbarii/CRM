import { Priority } from "@/shared/constants/enums/priority";
import { TaskHistoryTypes } from "@/shared/constants/enums/taskHistoryTypes";
import { TaskStatus } from "@/shared/constants/enums/taskStatus";
import { TaskTypes } from "@/shared/constants/enums/taskType";
import { IChecklistItem } from "./checkList";

interface IGetTaskResponse {
  id: number;
  code: number;
  title: string;
  description: string;
  priority: Priority;
  type: TaskTypes;
  taskStatus: TaskStatus;
  taskBoardId: number;
  taskBoardName: string;
  createDate: string;
  dueDate: string | null;
  employeeId: number;
  employeeName: string;
  lables: {
    id: number;
    name: string;
  }[];
  customers: {
    id: number;
    name: string;
  }[];
  files: {
    fileExtension: any;
    createDate: string;
    file: string;
    fileName: string;
    id: number;
  }[];
  taskHistories: {
    text: string[];
    historyType: TaskHistoryTypes;
    employee: {
      id: number;
      fullname: string;
      picture: string | null;
    };
    taskId: number;
    createDate: string;
  }[];
  isTested: boolean;
  isReviewed: boolean;
  creatorName: string;
  isArchived: boolean;
  taskCheckListDto: {
    backEndCheckList: IChecklistItem[] | null;
    devOpsCheckList: IChecklistItem[] | null;
    frontEndCheckList: IChecklistItem[] | null;
  };
}

export { IGetTaskResponse };
