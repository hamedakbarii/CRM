import moment from "jalali-moment";
import { createContext, useState } from "react";

import { useAbortableCall } from "@/shared/hooks/useAbortableCall";
import { getTask, getTasks } from "../../services";
import localStorageUtils from "@/shared/lib/utils/localStorage";

import { ICtxValue, ITaskParams } from "./interface";
import { IGetTasksResponse } from "../../services/models/getTasks";
import { IGetTaskResponse } from "../../services/models/getTask";
import { IAutoCompleteUIOptions } from "@/shared/ui/autoCompleteUI";
import { DayValue } from "@hassanmojab/react-modern-calendar-datepicker";
import { Priority } from "@/shared/constants/enums/priority";
import { TaskStatus } from "@/shared/constants/enums/taskStatus";
import { localStoragesName } from "@/shared/constants/enums";

const TasksContext = createContext<ICtxValue | null>(null);

const TasksProvider = ({ children }: { children: React.ReactNode }) => {
  const storedParams = localStorageUtils.getItem(
    localStoragesName.taskParamsKey,
  ) as ITaskParams | undefined;
  const [tasksList, setTasksList] = useState<IGetTasksResponse | null>(null);
  const [task, setTask] = useState<IGetTaskResponse | null>(null);
  const [selectedTask, setSelectedTask] = useState<
    IGetTasksResponse["list"][number] | null
  >(null);
  const [pageNumber, setPageNumber] = useState(storedParams?.pageNumber ?? 1);
  const [pageSize, setPageSize] = useState(storedParams?.pageSize ?? 25);
  const [name, setName] = useState(storedParams?.name ?? "");
  const [taskBoard, setTaskBoard] = useState<IAutoCompleteUIOptions<
    string,
    number
  > | null>(storedParams?.taskBoard ?? null);
  const [employee, setEmployee] = useState<IAutoCompleteUIOptions<
    string,
    number
  > | null>(storedParams?.employee ?? null);
  const [user, setUser] = useState<IAutoCompleteUIOptions<
    string,
    number
  > | null>(storedParams?.user ?? null);
  const [dueDate, setDueDate] = useState<DayValue>(
    storedParams?.dueDate ?? null,
  );
  const [priority, setPriority] = useState<Priority | null>(
    storedParams?.priority ?? null,
  );
  const [taskStatus, setTaskStatus] = useState<TaskStatus | null>(
    storedParams?.taskStatus ?? null,
  );
  const [createDate, setCreateDate] = useState<DayValue>(
    storedParams?.createDate ?? null,
  );
  const [taskId, setTaskId] = useState(storedParams?.taskId ?? "");
  const [customers, setCustomers] = useState<
    IAutoCompleteUIOptions<string, number, never, string | null>[]
  >(storedParams?.customers ?? []);
  const [taskLabels, setTaskLabels] = useState<
    IAutoCompleteUIOptions<string, number>[]
  >(storedParams?.taskLabels ?? []);

  const { isPending: isGetTasksListLoading, onSubmit: getTasksList } =
    useAbortableCall(
      async (values: { reset?: boolean }, { signal }) => {
        const { reset } = values;

        if (reset) {
          setName("");
          setTaskBoard(null);
          setEmployee(null);
          setUser(null);
          setDueDate(null);
          setPriority(null);
          setTaskStatus(null);
          setCreateDate(null);
          setTaskId("");
          setCustomers([]);
          setTaskLabels([]);
          setPageNumber(1);
          setPageSize(25);
          localStorageUtils.removeItem(localStoragesName.taskParamsKey);
        }

        const CreateDate = createDate
          ? moment(
              `${createDate.year}/${createDate.month}/${createDate.day}`,
              "jYYYY/jMM/jDD",
            ).format("YYYY-M-D")
          : undefined;
        const DueDate = dueDate
          ? moment(
              `${dueDate.year}/${dueDate.month}/${dueDate.day}`,
              "jYYYY/jMM/jDD",
            ).format("YYYY-M-D")
          : undefined;

        setSelectedTask(null);

        const params = {
          CreateDate,
          Q: !reset ? (name ? name : undefined) : undefined,
          TaskBoardId: !reset
            ? taskBoard
              ? taskBoard.value
              : undefined
            : undefined,
          TaskId: !reset ? (taskId ? +taskId : undefined) : undefined,
          DueDate,
          CreatedById: !reset ? (user ? user.value : undefined) : undefined,
          TaskStatus: !reset
            ? taskStatus !== null
              ? taskStatus
              : undefined
            : undefined,
          Priority: !reset
            ? priority !== null
              ? priority
              : undefined
            : undefined,
          EmployeeId: !reset
            ? employee
              ? employee.value
              : undefined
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
          PageNumber: !reset ? pageNumber : 1,
          PageSize: !reset ? pageSize : 25,
        };

        const { data } = await getTasks(params, { signal });
        if (!data) return null;

        return data;
      },
      (data) => {
        setTasksList(data);
      },
      (error) => console.log("ERROR_IN_GETTING_TASKS_LIST", error),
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
      (error) => console.log("ERROR_IN_GETTING_TASKS_LIST", error),
    );

  const handlePersistParams = () => {
    const params = {
      name,
      taskBoard,
      employee,
      user,
      dueDate,
      priority,
      taskStatus,
      createDate,
      taskId,
      customers,
      taskLabels,
    };

    localStorageUtils.setItem(localStoragesName.taskParamsKey, params);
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
      name,
      taskBoard,
      employee,
      user,
      dueDate,
      priority,
      taskStatus,
      createDate,
      taskId,
      customers,
      taskLabels,
    },
    actions: {
      setTask,
      setSelectedTask,
      setPageNumber,
      setPageSize,
      setName,
      setTaskBoard,
      setEmployee,
      setUser,
      setDueDate,
      setPriority,
      setTaskStatus,
      setCreateDate,
      setTaskId,
      setCustomers,
      setTaskLabels,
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
