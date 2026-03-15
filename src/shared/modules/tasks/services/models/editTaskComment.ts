import { ICreateTaskCommentBody } from "./createTaskComment";

export interface IEditTaskCommentBody extends ICreateTaskCommentBody {
  id: number;
}
