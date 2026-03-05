import { Priority } from "@/shared/constants/enums/priority";
import { TaskStatus } from "@/shared/constants/enums/taskStatus";

export interface ICreateTaskBody {
  title: string;
  taskStatus: TaskStatus;
  priority: Priority;
  taskBoardId: number;
  dueDate: string;
  taskLabelId: number[];
  customerIds: number[];
  description?: string;
}
