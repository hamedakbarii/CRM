import { createContext, useState } from "react";

import { useAbortableCall } from "@/shared/hooks/useAbortableCall";
import { getTask, getTasks } from "../../services";

import { ICtxValue } from "./interface";
import { IGetTasksResponse } from "../../services/models/getTasks";
import { IGetTaskResponse } from "../../services/models/getTask";
import { IAutoCompleteUIOptions } from "@/shared/ui/autoCompleteUI";
import { DayValue } from "@hassanmojab/react-modern-calendar-datepicker";
import moment from "jalali-moment";
import { IPriorityLabel, Priority } from "@/shared/constants/enums/priority";
import {
  ITaskStatusLabel,
  TaskStatus,
} from "@/shared/constants/enums/taskStatus";

const TasksContext = createContext<ICtxValue | null>(null);

const TasksProvider = ({ children }: { children: React.ReactNode }) => {
  const [tasksList, setTasksList] = useState<IGetTasksResponse | null>(null);
  const [task, setTask] = useState<IGetTaskResponse | null>(null);
  const [selectedTask, setSelectedTask] = useState<
    IGetTasksResponse["list"][number] | null
  >(null);
  const [pageNumber, setPageNumber] = useState(1);
  const [pageSize, setPageSize] = useState(25);
  const [name, setName] = useState("");
  const [taskBoard, setTaskBoard] = useState<IAutoCompleteUIOptions<
    string,
    number
  > | null>(null);
  const [employee, setEmployee] = useState<IAutoCompleteUIOptions<
    string,
    number
  > | null>(null);
  const [user, setUser] = useState<IAutoCompleteUIOptions<
    string,
    number
  > | null>(null);
  const [dueDate, setDueDate] = useState<DayValue>(null);
  const [priority, setPriority] = useState<IAutoCompleteUIOptions<
    IPriorityLabel,
    Priority
  > | null>(null);
  const [taskStatus, setTaskStatus] = useState<IAutoCompleteUIOptions<
    ITaskStatusLabel,
    TaskStatus
  > | null>(null);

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
          setPageNumber(1);
          setPageSize(25);
        }

        const DueDate = dueDate
          ? moment(
              `${dueDate.year}/${dueDate.month}/${dueDate.day}`,
              "jYYYY/jMM/jDD"
            ).format("YYYY-M-D")
          : undefined;

        setSelectedTask(null);

        const { data } = await getTasks(
          {
            Q: !reset ? (name ? name : undefined) : undefined,
            TaskBoardId: !reset
              ? taskBoard
                ? taskBoard.value
                : undefined
              : undefined,
            CreatedById: !reset ? (user ? user.value : undefined) : undefined,
            DueDate,
            EmployeeId: !reset
              ? employee
                ? employee.value
                : undefined
              : undefined,
            Priority: !reset
              ? priority
                ? priority.value
                : undefined
              : undefined,
            TaskStatus: !reset
              ? taskStatus
                ? taskStatus.value
                : undefined
              : undefined,
            PageNumber: !reset ? pageNumber : 1,
            PageSize: !reset ? pageSize : 25,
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
    },
    handlers: {
      getTasksList,
      getTaskById,
    },
  };

  return <TasksContext value={values}>{children}</TasksContext>;
};

export { TasksContext, TasksProvider };
