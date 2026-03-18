import { Dispatch, SetStateAction } from "react";
import { IGetTasksResponse } from "@/shared/modules/tasks/services/models/getTasks";

interface ICtxValue {
  states: IStates;
  actions: IActions;
  handlers: IHandlers;
}

interface IStates {
  isLoading: boolean;
  customer: {
    id: number;
    name: string;
  };
  tasksList: IGetTasksResponse | null;
  pageNumber: number;
  pageSize: number;
}
interface IActions {
  setPageNumber: Dispatch<SetStateAction<number>>;
  setPageSize: Dispatch<SetStateAction<number>>;
}
interface IHandlers {
  getTasksList: () => void;
}

export { ICtxValue };
