import moment from "jalali-moment";
import { createContext, useState } from "react";

import { useAbortableCall } from "@/shared/hooks/useAbortableCall";
import { getTask, getTasks } from "../../services";
import localStorageUtils from "@/shared/lib/utils/localStorage";

import { ICtxValue, ITaskParams, TaskFilterType } from "./interface";
import { IGetTasksResponse } from "../../services/models/getTasks";
import { IGetTaskResponse } from "../../services/models/getTask";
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
import { localStoragesName } from "@/shared/constants/enums";
import { OrderBy } from "@/shared/constants/enums/orderBy";
import { OrderTypes } from "@/shared/constants/enums/orderTypes";
import { useAppSelector } from "@/app/store/hooks/useAppSelector";

const TasksContext = createContext<ICtxValue | null>(null);

const TasksProvider = ({ children }: { children: React.ReactNode }) => {
  const { userInfo } = useAppSelector((s) => s.user);
  const storedParams = localStorageUtils.getItem(
    localStoragesName.taskParamsKey
  ) as ITaskParams | undefined;

  const [tasksList, setTasksList] = useState<IGetTasksResponse | null>(null);
  const [task, setTask] = useState<IGetTaskResponse | null>(null);
  const [selectedTask, setSelectedTask] = useState<
    IGetTasksResponse["list"][number] | null
  >(null);

  const [pageNumber, setPageNumber] = useState(storedParams?.pageNumber ?? 1);
  const [pageSize, setPageSize] = useState(storedParams?.pageSize ?? 100);
  const [updateDate, setUpdateDate] = useState<DayValue>(
    storedParams?.updateDate ?? null
  );
  const [name, setName] = useState(storedParams?.name ?? "");
  const [taskBoard, setTaskBoard] = useState<IAutoCompleteUIOptions<
    string,
    number
  > | null>(storedParams?.taskBoard ?? null);
  const [taskId, setTaskId] = useState(storedParams?.taskId ?? "");
  const [dueDateRange, setDueDateRange] = useState<DayRange>(
    storedParams?.dueDateRange ?? {
      from: null,
      to: null,
    }
  );
  const [createDateRange, setCreateDateRange] = useState<DayRange>(
    storedParams?.createDateRange ?? {
      from: null,
      to: null,
    }
  );
  const [users, setUsers] = useState<IAutoCompleteUIOptions<string, number>[]>(
    storedParams?.users ?? []
  );

  const [taskFilter, setTaskFilter] = useState(
    storedParams?.taskFilter ?? TaskFilterType.All
  );

  const [taskStatus, setTaskStatus] = useState<
    IAutoCompleteUIOptions<ITaskStatusLabel, TaskStatus>[]
  >(storedParams?.taskStatus ?? []);
  const [priorities, setPriorities] = useState<
    IAutoCompleteUIOptions<IPriorityLabel, Priority>[]
  >(storedParams?.priorities ?? []);
  const [orderBy, setOrderBy] = useState<OrderBy | null>(
    storedParams?.orderBy ?? null
  );
  const [orderType, setOrderType] = useState<OrderTypes | null>(
    storedParams?.orderType ?? null
  );
  const [employees, setEmployees] = useState<
    IAutoCompleteUIOptions<string, number>[]
  >(storedParams?.employees ?? []);
  const [customers, setCustomers] = useState<
    IAutoCompleteUIOptions<string, number, never, string | null>[]
  >(storedParams?.customers ?? []);
  const [taskLabels, setTaskLabels] = useState<
    IAutoCompleteUIOptions<string, number>[]
  >(storedParams?.taskLabels ?? []);
  const [showMyTask, setShowMyTask] = useState(
    storedParams?.showMyTask ?? false
  );

  const { isPending: isGetTasksListLoading, onSubmit: getTasksList } =
    useAbortableCall(
      async (
        values: {
          employeeIds?: number[];
          taskStatus?: TaskStatus[];
          FilterStatus?: TaskFilterType;
          reset?: boolean;
        },
        { signal }
      ) => {
        const { reset } = values;

        if (reset) {
          setName("");
          setTaskBoard(null);
          setEmployees([]);
          setUsers([]);
          setPriorities([]);
          setTaskStatus([]);
          setUpdateDate(null);
          setDueDateRange({
            from: null,
            to: null,
          });
          setCreateDateRange({
            from: null,
            to: null,
          });
          setPriorities([]);
          setOrderBy(null);
          setOrderType(null);
          setTaskId("");
          setCustomers([]);
          setTaskLabels([]);
          setPageNumber(1);
          setPageSize(25);
          setShowMyTask(false);
          localStorageUtils.removeItem(localStoragesName.taskParamsKey);
        }

        const { from: fromDueDate, to: upToDueDate } = dueDateRange;
        const { from: fromCreateDate, to: upToCreateDate } = createDateRange;

        const UpdateDate = !reset
          ? updateDate
            ? moment(
                `${updateDate.year}/${updateDate.month}/${updateDate.day}`,
                "jYYYY/jMM/jDD"
              ).format("YYYY-M-D")
            : undefined
          : undefined;
        const FromDueDate = !reset
          ? fromDueDate
            ? moment(
                `${fromDueDate.year}/${fromDueDate.month}/${fromDueDate.day}`,
                "jYYYY/jMM/jDD"
              ).format("YYYY-M-D")
            : undefined
          : undefined;
        const UpToDueDate = !reset
          ? upToDueDate
            ? moment(
                `${upToDueDate.year}/${upToDueDate.month}/${upToDueDate.day}`,
                "jYYYY/jMM/jDD"
              ).format("YYYY-M-D")
            : undefined
          : undefined;
        const FromCreateDate = !reset
          ? fromCreateDate
            ? moment(
                `${fromCreateDate.year}/${fromCreateDate.month}/${fromCreateDate.day}`,
                "jYYYY/jMM/jDD"
              ).format("YYYY-M-D")
            : undefined
          : undefined;
        const UpToCreateDate = !reset
          ? upToCreateDate
            ? moment(
                `${upToCreateDate.year}/${upToCreateDate.month}/${upToCreateDate.day}`,
                "jYYYY/jMM/jDD"
              ).format("YYYY-M-D")
            : undefined
          : undefined;

        setSelectedTask(null);

        const { data } = await getTasks(
          {
            UpdateDate,
            Q: !reset ? (name ? name : undefined) : undefined,
            TaskBoardId: !reset
              ? taskBoard
                ? taskBoard.value
                : undefined
              : undefined,
            TaskId: !reset ? (taskId ? +taskId : undefined) : undefined,
            FromDueDate,
            UpToDueDate,
            FromCreateDate,
            UpToCreateDate,
            CreatedByIds: !reset
              ? users?.length > 0
                ? users.map((u) => u.value)
                : undefined
              : undefined,
            TaskStatus: !reset
              ? values.FilterStatus === TaskFilterType.Done
                ? [TaskStatus.Completed]
                : taskStatus.length > 0
                ? taskStatus.map((s) => s.value)
                : undefined
              : undefined,
            Priority: !reset
              ? priorities.length > 0
                ? priorities.map((p) => p.value)
                : undefined
              : undefined,
            OrderBy: !reset
              ? orderBy !== null
                ? orderBy
                : undefined
              : undefined,
            OrderType: !reset
              ? orderType !== null
                ? orderType
                : undefined
              : undefined,
            EmployeeIds: !reset
              ? values.FilterStatus === TaskFilterType.Mine
                ? userInfo?.employeeId
                  ? [userInfo.employeeId]
                  : undefined
                : values.employeeIds ??
                  (employees.length > 0
                    ? employees.map((e) => e.value)
                    : undefined)
              : undefined,
            CustomerIds: !reset
              ? customers.length > 0
                ? customers.map((c) => c.value)
                : undefined
              : undefined,
            LabelIds: !reset
              ? taskLabels.length > 0
                ? taskLabels.map((t) => t.value)
                : undefined
              : undefined,

            IsReviewed:
              values.FilterStatus === TaskFilterType.IsReviewed
                ? true
                : undefined,
            PageNumber: !reset ? pageNumber : 1,
            PageSize: !reset ? pageSize : 100,
          },
          { signal }
        );
        if (!data) return null;

        return data;
      },
      (data) => {
        setTasksList(data);
      },
      (error) => console.log("ERROR_IN_GETTING_TASKS_LIST", error)
    );

  const { isPending: isGetTaskByIdLoading, onSubmit: getTaskById } =
    useAbortableCall(
      async (id: number, { signal }) => {
        const { data } = await getTask(id, { signal });
        if (!data) return null;

        return data;
      },
      (data) => {
        setTask(data);
      },
      (error) => console.log("ERROR_IN_GETTING_TASKS_LIST", error)
    );

  const handlePersistParams = () => {
    const params = {
      updateDate,
      name,
      taskBoard,
      taskId,
      dueDateRange,
      createDateRange,
      users,
      taskStatus,
      priorities,
      orderBy,
      orderType,
      employees,
      customers,
      taskLabels,
      showMyTask,
    };
    console.log("params", params);

    localStorageUtils.setItem(localStoragesName.taskParamsKey, params);
    window.dispatchEvent(new CustomEvent("filtersUpdated"));
  };

  const isLoading = isGetTasksListLoading || isGetTaskByIdLoading;

  const values: ICtxValue = {
    states: {
      isLoading,
      tasksList,
      task,
      selectedTask,
      pageNumber,
      pageSize,
      updateDate,
      name,
      taskBoard,
      taskId,
      dueDateRange,
      createDateRange,
      users,
      taskStatus,
      priorities,
      orderBy,
      orderType,
      employees,
      customers,
      taskLabels,
      showMyTask,
      taskFilter,
    },
    actions: {
      setTaskFilter,
      setTask,
      setSelectedTask,
      setPageNumber,
      setPageSize,
      setUpdateDate,
      setName,
      setTaskBoard,
      setTaskId,
      setDueDateRange,
      setCreateDateRange,
      setUsers,
      setTaskStatus,
      setPriorities,
      setOrderBy,
      setOrderType,
      setEmployees,
      setCustomers,
      setTaskLabels,
      setShowMyTask,
    },
    handlers: {
      getTasksList,
      getTaskById,
      handlePersistParams,
    },
  };

  return <TasksContext value={values}>{children}</TasksContext>;
};

export { TasksContext, TasksProvider };
