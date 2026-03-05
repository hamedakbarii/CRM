import { Dispatch, SetStateAction } from "react";
import { IGetTaskBoardContributersResponse } from "../../../services/models/getTaskBoardContributers";

export interface ICtxValue {
  states: IStates;
  actions: IActions;
  handlers: IHandlers;
}

interface IStates {
  isLoading: boolean;
  taskBoardId: number;
  taskBoardContributersList: IGetTaskBoardContributersResponse | null;
  selectedTaskBoardContributer:
    | IGetTaskBoardContributersResponse["list"][number]
    | null;
  pageNumber: number;
  pageSize: number;
  name: string;
}
interface IActions {
  setSelectedTaskBoardContributer: Dispatch<
    SetStateAction<IGetTaskBoardContributersResponse["list"][number] | null>
  >;
  setPageNumber: Dispatch<SetStateAction<number>>;
  setPageSize: Dispatch<SetStateAction<number>>;
  setName: Dispatch<SetStateAction<string>>;
}
interface IHandlers {
  getTaskBoardContributersList: (values: { reset?: boolean }) => void;
}
