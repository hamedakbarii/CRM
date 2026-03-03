import { ICreateTaskLabelBody } from "./createTaskLabel";

export interface IEditTaskLabelBody extends ICreateTaskLabelBody {
  id: number;
}
