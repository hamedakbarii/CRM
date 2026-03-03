import { Dispatch, SetStateAction } from "react";
import { IGetTasksResponse } from "../../../services/models/getTasks";
import { IGetTaskResponse } from "../../../services/models/getTask";
import { ICustomAutoCompleteOptions } from "@/shared/ui/autoCompleteUI";

export interface ICtxValue {
  states: IStates;
  actions: IActions;
  handlers: IHandlers;
}

interface IStates {
  isLoading: boolean;
  tasksList: IGetTasksResponse | null;
  task: IGetTaskResponse | null;
  selectedTask: IGetTasksResponse["list"][number] | null;
  pageNumber: number;
  pageSize: number;
  name: string;
  taskBoard: ICustomAutoCompleteOptions<string, number> | null;
}
interface IActions {
  setTask: Dispatch<SetStateAction<IGetTaskResponse | null>>;
  setSelectedTask: Dispatch<
    SetStateAction<IGetTasksResponse["list"][number] | null>
  >;
  setPageNumber: Dispatch<SetStateAction<number>>;
  setPageSize: Dispatch<SetStateAction<number>>;
  setName: Dispatch<SetStateAction<string>>;
  setTaskBoard: Dispatch<
    SetStateAction<ICustomAutoCompleteOptions<string, number> | null>
  >;
}
interface IHandlers {
  getTasksList: (values: { reset?: boolean }) => void;
  getTaskById: (id: number) => void;
}
