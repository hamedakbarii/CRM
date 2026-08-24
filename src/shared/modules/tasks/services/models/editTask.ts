import { ICreateTaskBody } from "./createTask";

export interface IEditTaskBody extends ICreateTaskBody {
  id: number;
  reasonForReferral: string;
  isArchived: boolean;
  isArchivedReason: string;
  taskCheckListItemIds: number[];
}
