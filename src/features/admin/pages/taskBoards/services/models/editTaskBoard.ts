import { ICreateTaskBoardBody } from "./createTaskBoard";

export interface IEditTaskBoardBody extends ICreateTaskBoardBody {
  id: number;
}
