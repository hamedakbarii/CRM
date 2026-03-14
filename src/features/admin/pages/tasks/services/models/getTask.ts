import { Priority } from "@/shared/constants/enums/priority";
import { TaskStatus } from "@/shared/constants/enums/taskStatus";
import { TaskTypes } from "@/shared/constants/enums/taskType";

interface IGetTaskResponse {
  id: number;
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
    picture: string;
  }[];
  taskHistories: {
    text: string[];
    // TODO: Replace with enum
    historyType: number;
    employeeId: number;
    taskId: number;
    createDate: string;
  }[];
  isTested: boolean;
  isReviewed: boolean;
}

export { IGetTaskResponse };
