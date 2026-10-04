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
import { TaskTypes } from "@/shared/constants/enums/taskType";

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
  taskBoard: IAutoCompleteUIOptions<string, number>[];
  taskId: string;
  dueDateRange: DayRange;
  createDateRange: DayRange;
  users: IAutoCompleteUIOptions<string, number>[];
  taskStatus: IAutoCompleteUIOptions<ITaskStatusLabel, TaskStatus>[];
  taskTypes: IAutoCompleteUIOptions<string, TaskTypes>[];
  priorities: IAutoCompleteUIOptions<IPriorityLabel, Priority>[];
  orderBy: OrderBy | null;
  orderType: OrderTypes | null;
  employees: IAutoCompleteUIOptions<string, number>[];
  customers: IAutoCompleteUIOptions<string, number, never, string | null>[];
  taskLabels: IAutoCompleteUIOptions<string, number>[];
  showMyTask: boolean;
  taskFilter: TaskFilterType;
  actions: { showSidebar: boolean };
}
interface IActions {
  setTaskFilter: (filter: TaskFilterType) => void;
  setTask: Dispatch<SetStateAction<IGetTaskResponse | null>>;
  setSelectedTask: Dispatch<
    SetStateAction<IGetTasksResponse["list"][number] | null>
  >;
  setPageNumber: (page: number) => void;
  setPageSize: (size: number) => void;
  setUpdateDate: (date: DayValue | null) => void;
  setName: (name: string) => void;
  setTaskBoard: (board: IAutoCompleteUIOptions<string, number>[]) => void;
  setTaskId: (id: string) => void;
  setDueDateRange: (range: DayRange) => void;
  setCreateDateRange: (range: DayRange) => void;
  setUsers: (users: IAutoCompleteUIOptions<string, number>[]) => void;
  setTaskStatus: (
    status: IAutoCompleteUIOptions<ITaskStatusLabel, TaskStatus>[],
  ) => void;
  setTaskTypes: (types: IAutoCompleteUIOptions<string, TaskTypes>[]) => void;
  setPriorities: (
    priorities: IAutoCompleteUIOptions<IPriorityLabel, Priority>[],
  ) => void;
  setOrderBy: (orderBy: OrderBy | null) => void;
  setOrderType: (orderType: OrderTypes | null) => void;
  setEmployees: (employees: IAutoCompleteUIOptions<string, number>[]) => void;
  setCustomers: (
    customers: IAutoCompleteUIOptions<string, number, never, string | null>[],
  ) => void;
  setTaskLabels: (labels: IAutoCompleteUIOptions<string, number>[]) => void;
  setShowMyTask: (show: boolean) => void;
  setActions: Dispatch<SetStateAction<{ showSidebar: boolean }>>;
}
interface IHandlers {
  getTasksList: (values: {
    employeeIds?: number[];
    taskStatus?: TaskStatus[];
    taskTypes?: TaskTypes[];
    FilterStatus?: TaskFilterType;
    reset?: boolean;
  }) => void;
  getTaskById: (id: number) => void;
  handlePersistParams: () => void;
  getRegisteredTasks: () => void;
}

enum TaskFilterType {
  All,
  Mine,
  Done,
  IsReviewed,
  InProgress,
  Incomplete,
  OverdueTasks,
  Registered,
}
const TaskFilterTypeLabel = {
  [TaskFilterType.All]: "همه",
  [TaskFilterType.Mine]: "تسک های من",
  [TaskFilterType.IsReviewed]: "تسک های نیاز به بررسی",
  [TaskFilterType.InProgress]: "تسک های درحال انجام",
  [TaskFilterType.Incomplete]: "تسک های ناقص",
  [TaskFilterType.Done]: "تسک های انجام شده + حذف شده",
  [TaskFilterType.OverdueTasks]: "تسک های سررسید شده",
  [TaskFilterType.Registered]: "آخرین تسک های ثبت شده",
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
  taskTypes?: IAutoCompleteUIOptions<string, TaskTypes>[];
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
