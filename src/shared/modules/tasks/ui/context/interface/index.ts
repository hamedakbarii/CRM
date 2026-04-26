import { Dispatch, SetStateAction } from "react";
import { IGetTasksResponse } from "../../../services/models/getTasks";
import { IGetTaskResponse } from "../../../services/models/getTask";
import { IAutoCompleteUIOptions } from "@/shared/ui/autoCompleteUI";
import {
  DayRange,
  DayValue,
} from "@hassanmojab/react-modern-calendar-datepicker";
import { IPriorityLabel, Priority } from "@/shared/constants/enums/priority";
import {
  ITaskStatusLabel,
  TaskStatus,
} from "@/shared/constants/enums/taskStatus";
import { OrderBy } from "@/shared/constants/enums/orderBy";
import { OrderTypes } from "@/shared/constants/enums/orderTypes";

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
  updateDate: DayValue;
  name: string;
  taskBoard: IAutoCompleteUIOptions<string, number> | null;
  taskId: string;
  dueDateRange: DayRange;
  createDateRange: DayRange;
  users: IAutoCompleteUIOptions<string, number>[];
  taskStatus: IAutoCompleteUIOptions<ITaskStatusLabel, TaskStatus>[];
  priorities: IAutoCompleteUIOptions<IPriorityLabel, Priority>[];
  orderBy: OrderBy | null;
  orderType: OrderTypes | null;
  employees: IAutoCompleteUIOptions<string, number>[];
  customers: IAutoCompleteUIOptions<string, number, never, string | null>[];
  taskLabels: IAutoCompleteUIOptions<string, number>[];
  showMyTask: boolean;
  taskFilter: TaskFilterType
}
interface IActions {
  setTaskFilter: Dispatch<SetStateAction<TaskFilterType>>;
  setTask: Dispatch<SetStateAction<IGetTaskResponse | null>>;
  setSelectedTask: Dispatch<
    SetStateAction<IGetTasksResponse["list"][number] | null>
  >;
  setPageNumber: Dispatch<SetStateAction<number>>;
  setPageSize: Dispatch<SetStateAction<number>>;
  setUpdateDate: Dispatch<SetStateAction<DayValue>>;
  setName: Dispatch<SetStateAction<string>>;
  setTaskBoard: Dispatch<
    SetStateAction<IAutoCompleteUIOptions<string, number> | null>
  >;
  setTaskId: Dispatch<SetStateAction<string>>;
  setDueDateRange: Dispatch<SetStateAction<DayRange>>;
  setCreateDateRange: Dispatch<SetStateAction<DayRange>>;
  setUsers: Dispatch<SetStateAction<IAutoCompleteUIOptions<string, number>[]>>;
  setTaskStatus: Dispatch<
    SetStateAction<IAutoCompleteUIOptions<ITaskStatusLabel, TaskStatus>[]>
  >;
  setPriorities: Dispatch<
    SetStateAction<IAutoCompleteUIOptions<IPriorityLabel, Priority>[]>
  >;
  setOrderBy: Dispatch<SetStateAction<OrderBy | null>>;
  setOrderType: Dispatch<SetStateAction<OrderTypes | null>>;
  setEmployees: Dispatch<
    SetStateAction<IAutoCompleteUIOptions<string, number>[]>
  >;
  setCustomers: Dispatch<
    SetStateAction<
      IAutoCompleteUIOptions<string, number, never, string | null>[]
    >
  >;
  setTaskLabels: Dispatch<
    SetStateAction<IAutoCompleteUIOptions<string, number>[]>
  >;
  setShowMyTask: Dispatch<SetStateAction<boolean>>;
}
interface IHandlers {
  getTasksList: (values: {
    employeeIds?: number[];
    taskStatus?: TaskStatus[];
    FilterStatus?: TaskFilterType;
    reset?: boolean;
  }) => void;
  getTaskById: (id: number) => void;
  handlePersistParams: () => void;
}

enum TaskFilterType {
  All,
  Mine,
  Done,
  IsReviewed
}
const TaskFilterTypeLabel = {
  [TaskFilterType.All]: "همه",
  [TaskFilterType.Mine]: "من",
  [TaskFilterType.IsReviewed]: "نیاز به بررسی",
  [TaskFilterType.Done]: "انجام شده",
};

interface ITaskParams {
  createDate: DayValue;
  updateDate: DayValue;
  name: string;
  taskBoard: IAutoCompleteUIOptions<string, number> | null;
  taskId: string;
  dueDateRange: DayRange;
  createDateRange: DayRange;
  users: IAutoCompleteUIOptions<string, number>[];
  taskStatus: IAutoCompleteUIOptions<ITaskStatusLabel, TaskStatus>[];
  priorities: IAutoCompleteUIOptions<IPriorityLabel, Priority>[];
  orderBy: OrderBy | null;
  orderType: OrderTypes | null;
  employees: IAutoCompleteUIOptions<string, number>[];
  customers: IAutoCompleteUIOptions<string, number, never, string | null>[];
  taskLabels: IAutoCompleteUIOptions<string, number>[];
  showMyTask: boolean;
  pageNumber: number;
  pageSize: number;
  employeeIdFilter?: number;
  taskStatusFilter?: TaskStatus;
  taskFilter?: TaskFilterType;
}

export { ICtxValue, ITaskParams, TaskFilterType, TaskFilterTypeLabel };
