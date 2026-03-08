import { Dispatch, SetStateAction } from "react";
import { IGetTasksResponse } from "../../../services/models/getTasks";
import { IGetTaskResponse } from "../../../services/models/getTask";
import { IAutoCompleteUIOptions } from "@/shared/ui/autoCompleteUI";
import { DayValue } from "@hassanmojab/react-modern-calendar-datepicker";
import { IPriorityLabel, Priority } from "@/shared/constants/enums/priority";
import {
  ITaskStatusLabel,
  TaskStatus,
} from "@/shared/constants/enums/taskStatus";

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
  taskBoard: IAutoCompleteUIOptions<string, number> | null;
  employee: IAutoCompleteUIOptions<string, number> | null;
  user: IAutoCompleteUIOptions<string, number> | null;
  dueDate: DayValue;
  priority: IAutoCompleteUIOptions<IPriorityLabel, Priority> | null;
  taskStatus: IAutoCompleteUIOptions<ITaskStatusLabel, TaskStatus> | null;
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
    SetStateAction<IAutoCompleteUIOptions<string, number> | null>
  >;
  setEmployee: Dispatch<
    SetStateAction<IAutoCompleteUIOptions<string, number> | null>
  >;
  setUser: Dispatch<
    SetStateAction<IAutoCompleteUIOptions<string, number> | null>
  >;
  setDueDate: Dispatch<SetStateAction<DayValue>>;
  setPriority: Dispatch<
    SetStateAction<IAutoCompleteUIOptions<IPriorityLabel, Priority> | null>
  >;
  setTaskStatus: Dispatch<
    SetStateAction<IAutoCompleteUIOptions<ITaskStatusLabel, TaskStatus> | null>
  >;
}
interface IHandlers {
  getTasksList: (values: { reset?: boolean }) => void;
  getTaskById: (id: number) => void;
}
