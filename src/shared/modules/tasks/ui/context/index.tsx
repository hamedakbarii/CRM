import moment from "jalali-moment";
import { createContext, useState, useCallback, useEffect } from "react";
import { useAbortableCall } from "@/shared/hooks/useAbortableCall";
import { getTask, getTasks } from "../../services";
import localStorageUtils from "@/shared/lib/utils/localStorage";

import { ICtxValue, TaskFilterType } from "./interface";
import { IGetTasksResponse } from "../../services/models/getTasks";
import { IGetTaskResponse } from "../../services/models/getTask";
import { IAutoCompleteUIOptions } from "@/shared/ui/autoCompleteUI";
import {
  DayRange,
  DayValue,
  utils,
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

interface IFilterState {
  pageNumber: number;
  pageSize: number;
  updateDate: DayValue | null;
  name: string;
  taskBoard: IAutoCompleteUIOptions<string, number>[];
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
}

const TasksProvider = ({ children }: { children: React.ReactNode }) => {
  const today = utils("fa").getToday();
  const { userInfo } = useAppSelector((s) => s.user);
  const storedData = localStorageUtils.getItem(localStoragesName.taskParamsKey);

  const [tasksList, setTasksList] = useState<IGetTasksResponse | null>(null);
  const [task, setTask] = useState<IGetTaskResponse | null>(null);
  const [selectedTask, setSelectedTask] = useState<
    IGetTasksResponse["list"][number] | null
  >(null);
  const [taskFilter, setTaskFilter] = useState<TaskFilterType>(
    (storedData as any)?.taskFilter ?? TaskFilterType.All,
  );

  const [filtersByState, setFiltersByState] = useState<
    Record<TaskFilterType, IFilterState>
  >({
    [TaskFilterType.All]: (storedData as any)?.filters?.[
      TaskFilterType.All
    ] ?? {
      pageNumber: 1,
      pageSize: 100,
      updateDate: null,
      name: "",
      taskBoard: [],
      taskId: "",
      dueDateRange: { from: null, to: null },
      createDateRange: { from: null, to: null },
      users: [],
      taskStatus: [],
      priorities: [],
      orderBy: null,
      orderType: null,
      employees: [],
      customers: [],
      taskLabels: [],
      showMyTask: false,
    },
    [TaskFilterType.Mine]: (storedData as any)?.filters?.[
      TaskFilterType.Mine
    ] ?? {
      pageNumber: 1,
      pageSize: 100,
      updateDate: null,
      name: "",
      taskBoard: [],
      taskId: "",
      dueDateRange: { from: null, to: null },
      createDateRange: { from: null, to: null },
      users: [],
      taskStatus: [],
      priorities: [],
      orderBy: null,
      orderType: null,
      employees: [],
      customers: [],
      taskLabels: [],
      showMyTask: false,
    },
    [TaskFilterType.Done]: (storedData as any)?.filters?.[
      TaskFilterType.Done
    ] ?? {
      pageNumber: 1,
      pageSize: 100,
      updateDate: null,
      name: "",
      taskBoard: [],
      taskId: "",
      dueDateRange: { from: null, to: null },
      createDateRange: { from: null, to: null },
      users: [],
      taskStatus: [],
      priorities: [],
      orderBy: null,
      orderType: null,
      employees: [],
      customers: [],
      taskLabels: [],
      showMyTask: false,
    },
    [TaskFilterType.IsReviewed]: (storedData as any)?.filters?.[
      TaskFilterType.IsReviewed
    ] ?? {
      pageNumber: 1,
      pageSize: 100,
      updateDate: null,
      name: "",
      taskBoard: [],
      taskId: "",
      dueDateRange: { from: null, to: null },
      createDateRange: { from: null, to: null },
      users: [],
      taskStatus: [],
      priorities: [],
      orderBy: null,
      orderType: null,
      employees: [],
      customers: [],
      taskLabels: [],
      showMyTask: false,
    },
    [TaskFilterType.InProgress]: (storedData as any)?.filters?.[
      TaskFilterType.InProgress
    ] ?? {
      pageNumber: 1,
      pageSize: 100,
      updateDate: null,
      name: "",
      taskBoard: [],
      taskId: "",
      dueDateRange: { from: null, to: null },
      createDateRange: { from: null, to: null },
      users: [],
      taskStatus: [],
      priorities: [],
      orderBy: null,
      orderType: null,
      employees: [],
      customers: [],
      taskLabels: [],
      showMyTask: false,
    },
    [TaskFilterType.Incomplete]: (storedData as any)?.filters?.[
      TaskFilterType.Incomplete
    ] ?? {
      pageNumber: 1,
      pageSize: 100,
      updateDate: null,
      name: "",
      taskBoard: [],
      taskId: "",
      dueDateRange: { from: null, to: null },
      createDateRange: { from: null, to: null },
      users: [],
      taskStatus: [],
      priorities: [],
      orderBy: null,
      orderType: null,
      employees: [],
      customers: [],
      taskLabels: [],
      showMyTask: false,
    },
    [TaskFilterType.OverdueTasks]: (storedData as any)?.filters?.[
      TaskFilterType.OverdueTasks
    ] ?? {
      pageNumber: 1,
      pageSize: 100,
      updateDate: null,
      name: "",
      taskBoard: [],
      taskId: "",
      dueDateRange: { from: null, to: null },
      createDateRange: { from: null, to: null },
      users: [],
      taskStatus: [],
      priorities: [],
      orderBy: null,
      orderType: null,
      employees: [],
      customers: [],
      taskLabels: [],
      showMyTask: false,
    },
    [TaskFilterType.Registered]: (storedData as any)?.filters?.[
      TaskFilterType.Registered
    ] ?? {
      pageNumber: 1,
      pageSize: 100,
      updateDate: null,
      name: "",
      taskBoard: [],
      taskId: "",
      dueDateRange: { from: null, to: null },
      createDateRange: { from: null, to: null },
      users: [],
      taskStatus: [],
      priorities: [],
      orderBy: null,
      orderType: null,
      employees: [],
      customers: [],
      taskLabels: [],
      showMyTask: false,
    },
  });

  const getCurrentFilters = useCallback(
    () => filtersByState[taskFilter],
    [filtersByState, taskFilter],
  );

  const updateCurrentFilters = useCallback(
    (updates: Partial<IFilterState>) => {
      setFiltersByState((prev) => ({
        ...prev,
        [taskFilter]: { ...prev[taskFilter], ...updates },
      }));
    },
    [taskFilter],
  );

  const setPageNumber = useCallback(
    (value: number) => updateCurrentFilters({ pageNumber: value }),
    [updateCurrentFilters],
  );
  const setPageSize = useCallback(
    (value: number) => updateCurrentFilters({ pageSize: value }),
    [updateCurrentFilters],
  );
  const setUpdateDate = useCallback(
    (value: DayValue | null) => updateCurrentFilters({ updateDate: value }),
    [updateCurrentFilters],
  );
  const setName = useCallback(
    (value: string) => updateCurrentFilters({ name: value }),
    [updateCurrentFilters],
  );
  const setTaskBoard = useCallback(
    (value: IAutoCompleteUIOptions<string, number>[]) =>
      updateCurrentFilters({ taskBoard: value }),
    [updateCurrentFilters],
  );
  const setTaskId = useCallback(
    (value: string) => updateCurrentFilters({ taskId: value }),
    [updateCurrentFilters],
  );
  const setDueDateRange = useCallback(
    (value: DayRange) => updateCurrentFilters({ dueDateRange: value }),
    [updateCurrentFilters],
  );
  const setCreateDateRange = useCallback(
    (value: DayRange) => updateCurrentFilters({ createDateRange: value }),
    [updateCurrentFilters],
  );
  const setUsers = useCallback(
    (value: IAutoCompleteUIOptions<string, number>[]) =>
      updateCurrentFilters({ users: value }),
    [updateCurrentFilters],
  );
  const setTaskStatus = useCallback(
    (value: IAutoCompleteUIOptions<ITaskStatusLabel, TaskStatus>[]) =>
      updateCurrentFilters({ taskStatus: value }),
    [updateCurrentFilters],
  );
  const setPriorities = useCallback(
    (value: IAutoCompleteUIOptions<IPriorityLabel, Priority>[]) =>
      updateCurrentFilters({ priorities: value }),
    [updateCurrentFilters],
  );
  const setOrderBy = useCallback(
    (value: OrderBy | null) => updateCurrentFilters({ orderBy: value }),
    [updateCurrentFilters],
  );
  const setOrderType = useCallback(
    (value: OrderTypes | null) => updateCurrentFilters({ orderType: value }),
    [updateCurrentFilters],
  );
  const setEmployees = useCallback(
    (value: IAutoCompleteUIOptions<string, number>[]) =>
      updateCurrentFilters({ employees: value }),
    [updateCurrentFilters],
  );
  const setCustomers = useCallback(
    (value: IAutoCompleteUIOptions<string, number, never, string | null>[]) =>
      updateCurrentFilters({ customers: value }),
    [updateCurrentFilters],
  );
  const setTaskLabels = useCallback(
    (value: IAutoCompleteUIOptions<string, number>[]) =>
      updateCurrentFilters({ taskLabels: value }),
    [updateCurrentFilters],
  );
  const setShowMyTask = useCallback(
    (value: boolean) => updateCurrentFilters({ showMyTask: value }),
    [updateCurrentFilters],
  );
  const { isPending: isGetTasksListLoading, onSubmit: getTasksListRaw } =
    useAbortableCall(
      async (
        values: {
          employeeIds?: number[];
          taskStatus?: TaskStatus[];
          FilterStatus?: TaskFilterType;
          OrderBy?: OrderBy;
          OrderType?: OrderTypes;
          reset?: boolean;
        },
        { signal },
      ) => {
        const { reset, FilterStatus } = values;
        const currentFilter = reset
          ? TaskFilterType.All
          : (FilterStatus ?? taskFilter);
        const current = getCurrentFilters();

        if (reset) {
          const defaultFilters: IFilterState = {
            pageNumber: 1,
            pageSize: 25,
            updateDate: null,
            name: "",
            taskBoard: [],
            taskId: "",
            dueDateRange: { from: null, to: null },
            createDateRange: { from: null, to: null },
            users: [],
            taskStatus: [],
            priorities: [],
            orderBy: null,
            orderType: null,
            employees: [],
            customers: [],
            taskLabels: [],
            showMyTask: false,
          };
          updateCurrentFilters(defaultFilters);
          setSelectedTask(null);
        }

        const { from: fromDueDate, to: upToDueDate } = current.dueDateRange;
        const { from: fromCreateDate, to: upToCreateDate } =
          current.createDateRange;

        const params = {
          UpdateDate: current.updateDate
            ? moment(
                `${current.updateDate.year}/${current.updateDate.month}/${current.updateDate.day}`,
                "jYYYY/jMM/jDD",
              ).format("YYYY-M-D")
            : undefined,
          Q: current.name || undefined,
          TaskBoardIds:
            current.taskBoard?.length > 0
              ? current.taskBoard.map((tb) => tb.value)
              : undefined,
          TaskId: current.taskId ? +current.taskId : undefined,
          $FromDueDate: fromDueDate
            ? moment(
                `${fromDueDate.year}/${fromDueDate.month}/${fromDueDate.day}`,
                "jYYYY/jMM/jDD",
              ).format("YYYY-M-D")
            : undefined,
          UpToDueDate:
            currentFilter === TaskFilterType.OverdueTasks
              ? moment(
                  `${today.year}/${today.month}/${today.day}`,
                  "jYYYY/jMM/jDD",
                ).format("YYYY-M-D")
              : upToDueDate
                ? moment(
                    `${upToDueDate.year}/${upToDueDate.month}/${upToDueDate.day}`,
                    "jYYYY/jMM/jDD",
                  ).format("YYYY-M-D")
                : undefined,
          FromCreateDate: fromCreateDate
            ? moment(
                `${fromCreateDate.year}/${fromCreateDate.month}/${fromCreateDate.day}`,
                "jYYYY/jMM/jDD",
              ).format("YYYY-M-D")
            : undefined,
          UpToCreateDate: upToCreateDate
            ? moment(
                `${upToCreateDate.year}/${upToCreateDate.month}/${upToCreateDate.day}`,
                "jYYYY/jMM/jDD",
              ).format("YYYY-M-D")
            : undefined,
          CreatedByIds:
            current.users?.length > 0
              ? current.users.map((u) => u.value)
              : undefined,
          TaskStatus:
            currentFilter === TaskFilterType.Done
              ? [TaskStatus.Completed, TaskStatus.Deleted]
              : currentFilter === TaskFilterType.InProgress
                ? [TaskStatus.InProgress]
                : currentFilter === TaskFilterType.Incomplete
                  ? [TaskStatus.Incomplete]
                  : current.taskStatus?.length > 0
                    ? current.taskStatus.map((s) => s.value)
                    : undefined,
          Priority:
            current.priorities?.length > 0
              ? current.priorities.map((p) => p.value)
              : undefined,
          // OrderBy: values.OrderBy ?? current.orderBy ?? undefined,
          // OrderType: values.OrderType ?? current.orderType ?? undefined,
          OrderBy:
            currentFilter === TaskFilterType.Registered
              ? 5 // OrderBy.Id
              : (values.OrderBy ?? current.orderBy ?? undefined),
          OrderType:
            currentFilter === TaskFilterType.Registered
              ? 2 // OrderTypes.Descending
              : (values.OrderType ?? current.orderType ?? undefined),
          EmployeeIds:
            currentFilter === TaskFilterType.Mine
              ? userInfo?.employeeId
                ? [userInfo.employeeId]
                : undefined
              : (values.employeeIds ??
                (current.employees?.length > 0
                  ? current.employees.map((e) => e.value)
                  : undefined)),
          CustomerIds:
            current.customers?.length > 0
              ? current.customers?.map((c) => c.value)
              : undefined,
          LabelIds:
            current.taskLabels?.length > 0
              ? current.taskLabels.map((t) => t.value)
              : undefined,
          IsReviewed:
            currentFilter === TaskFilterType.IsReviewed ? true : undefined,
          PageNumber: reset ? 1 : current.pageNumber,
          PageSize: reset ? 100 : current.pageSize,
        };

        setSelectedTask(null);

        const { data } = await getTasks(params, { signal });
        return data;
      },
      (data) => setTasksList(data),
      (error) => console.log("ERROR_IN_GETTING_TASKS_LIST", error),
    );

  const getTasksList = useCallback(
    (values) => {
      getTasksListRaw(values);
    },
    [getTasksListRaw],
  );

  useEffect(() => {
    const current = getCurrentFilters();

    const normalizedTaskBoard = (() => {
      if (!current?.taskBoard) return [];
      if (Array.isArray(current?.taskBoard)) return current.taskBoard;
      if (
        typeof current.taskBoard === "object" &&
        "value" in current.taskBoard
      ) {
        return [current.taskBoard];
      }
      return [];
    })();

    // eslint-disable-next-line react-hooks/set-state-in-effect
    setPageNumber(current?.pageNumber);
    setPageSize(current?.pageSize);
    setUpdateDate(current?.updateDate);
    setName(current?.name);
    setTaskBoard(normalizedTaskBoard);
    setTaskId(current?.taskId);
    setDueDateRange(current?.dueDateRange);
    setCreateDateRange(current?.createDateRange);
    setUsers(current?.users);
    setTaskStatus(current?.taskStatus);
    setPriorities(current?.priorities);
    setOrderBy(current?.orderBy);
    setOrderType(current?.orderType);
    setEmployees(current?.employees);
    setCustomers(current?.customers);
    setTaskLabels(current?.taskLabels);
    setShowMyTask(current?.showMyTask);
    // getTasksList({ FilterStatus: taskFilter });

    if (taskFilter !== TaskFilterType.Registered) {
      getTasksList({ FilterStatus: taskFilter });
    }
  }, [taskFilter]);

  const getRegisteredTasks = useCallback(async () => {
    try {
      const { data } = await getTasks({
        OrderBy: OrderBy.Id,
        OrderType: OrderTypes.Descending,
        PageNumber: 1,
        PageSize: 100,
      });
      setTasksList(data);
    } catch (error) {
      console.log("ERROR_IN_GETTING_REGISTERED_TASKS", error);
    }
  }, []);

  useEffect(() => {
    if (taskFilter !== TaskFilterType.Registered) {
      getTasksList({ FilterStatus: taskFilter });
    } else {
      // eslint-disable-next-line react-hooks/set-state-in-effect
      getRegisteredTasks();
    }
  }, []);

  const { isPending: isGetTaskByIdLoading, onSubmit: getTaskById } =
    useAbortableCall(
      async (id: number, { signal }) => {
        const { data } = await getTask(id, { signal });
        return data;
      },
      (data) => setTask(data),
      (error) => console.log("ERROR_IN_GETTING_TASKS_LIST", error),
    );

  const handlePersistParams = useCallback(() => {
    const data = {
      taskFilter,
      filters: filtersByState,
    };
    localStorageUtils.setItem(localStoragesName.taskParamsKey, data);
    window.dispatchEvent(new CustomEvent("filtersUpdated"));
  }, [taskFilter, filtersByState]);

  useEffect(() => {
    handlePersistParams();
  }, [handlePersistParams]);

  const currentFilters = getCurrentFilters();
  const isLoading = isGetTasksListLoading || isGetTaskByIdLoading;

  const values: ICtxValue = {
    states: {
      isLoading,
      tasksList,
      task,
      selectedTask,
      pageNumber: currentFilters?.pageNumber,
      pageSize: currentFilters?.pageSize,
      updateDate: currentFilters?.updateDate ?? null,
      name: currentFilters?.name,
      taskBoard: currentFilters?.taskBoard,
      taskId: currentFilters?.taskId,
      dueDateRange: currentFilters?.dueDateRange,
      createDateRange: currentFilters?.createDateRange,
      users: currentFilters?.users,
      taskStatus: currentFilters?.taskStatus,
      priorities: currentFilters?.priorities,
      orderBy: currentFilters?.orderBy,
      orderType: currentFilters?.orderType,
      employees: currentFilters?.employees,
      customers: currentFilters?.customers,
      taskLabels: currentFilters?.taskLabels,
      showMyTask: currentFilters?.showMyTask,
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
      getRegisteredTasks,
    },
  };

  return (
    <TasksContext.Provider value={values}>{children}</TasksContext.Provider>
  );
};

export { TasksContext, TasksProvider };
