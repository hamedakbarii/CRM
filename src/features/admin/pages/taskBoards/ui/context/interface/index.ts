import { Dispatch, SetStateAction } from "react";
import { IGetTaskBoardsResponse } from "../../../services/models/getTaskBoards";
import { IGetTaskBoardResponse } from "../../../services/models/getTaskBoard";

export interface ICtxValue {
  states: IStates;
  actions: IActions;
  handlers: IHandlers;
}

interface IStates {
  isLoading: boolean;
  taskBoardsList: IGetTaskBoardsResponse | null;
  taskBoard: IGetTaskBoardResponse | null;
  selectedTaskBoard: IGetTaskBoardsResponse["list"][number] | null;
  pageNumber: number;
  pageSize: number;
  name: string;
}
interface IActions {
  setTaskBoard: Dispatch<SetStateAction<IGetTaskBoardResponse | null>>;
  setSelectedTaskBoard: Dispatch<
    SetStateAction<IGetTaskBoardsResponse["list"][number] | null>
  >;
  setPageNumber: Dispatch<SetStateAction<number>>;
  setPageSize: Dispatch<SetStateAction<number>>;
  setName: Dispatch<SetStateAction<string>>;
}
interface IHandlers {
  getTaskBoardsList: (values: { reset?: boolean }) => void;
  getTaskBoardById: (id: number) => void;
}
