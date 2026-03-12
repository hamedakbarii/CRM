import { Dispatch, SetStateAction } from "react";
import { IGetTasksResponse } from "../../../services/models/getTasks";
import { IGetTaskResponse } from "../../../services/models/getTask";
import { IAutoCompleteUIOptions } from "@/shared/ui/autoCompleteUI";
import { DayValue } from "@hassanmojab/react-modern-calendar-datepicker";
import { Priority } from "@/shared/constants/enums/priority";
import { TaskStatus } from "@/shared/constants/enums/taskStatus";

interface ICtxValue {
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
  priority: Priority | null;
  taskStatus: TaskStatus | null;
  createDate: DayValue;
  taskId: string;
  customers: IAutoCompleteUIOptions<string, number, never, string | null>[];
  taskLabels: IAutoCompleteUIOptions<string, number>[];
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
  setPriority: Dispatch<SetStateAction<Priority | null>>;
  setTaskStatus: Dispatch<SetStateAction<TaskStatus | null>>;
  setCreateDate: Dispatch<SetStateAction<DayValue>>;
  setTaskId: Dispatch<SetStateAction<string>>;
  setCustomers: Dispatch<
    SetStateAction<
      IAutoCompleteUIOptions<string, number, never, string | null>[]
    >
  >;
  setTaskLabels: Dispatch<
    SetStateAction<IAutoCompleteUIOptions<string, number>[]>
  >;
}
interface IHandlers {
  getTasksList: (values: { reset?: boolean }) => void;
  getTaskById: (id: number) => void;
  handlePersistParams: () => void;
}

interface ITaskParams {
  name: string;
  taskBoard: IAutoCompleteUIOptions<string, number> | null;
  employee: IAutoCompleteUIOptions<string, number> | null;
  user: IAutoCompleteUIOptions<string, number> | null;
  dueDate: DayValue;
  priority: Priority | null;
  taskStatus: TaskStatus | null;
  createDate: DayValue;
  taskId: string;
  customers: IAutoCompleteUIOptions<string, number, never, string | null>[];
  taskLabels: IAutoCompleteUIOptions<string, number>[];
  pageNumber: number;
  pageSize: number;
}

export { ICtxValue, ITaskParams };
