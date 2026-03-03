import { createContext, useState } from "react";

import { useAbortableCall } from "@/shared/hooks/useAbortableCall";
import { getTask, getTasks } from "../../services";

import { ICtxValue } from "./interface";
import { IGetTasksResponse } from "../../services/models/getTasks";
import { IGetTaskResponse } from "../../services/models/getTask";
import { ICustomAutoCompleteOptions } from "@/shared/ui/autoCompleteUI";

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
  const [taskBoard, setTaskBoard] = useState<ICustomAutoCompleteOptions<
    string,
    number
  > | null>(null);

  const { isPending: isGetTasksListLoading, onSubmit: getTasksList } =
    useAbortableCall(
      async (values: { reset?: boolean }, { signal }) => {
        const { reset } = values;

        if (reset) {
          setName("");
          setTaskBoard(null);
          setPageNumber(1);
          setPageSize(25);
        }

        setSelectedTask(null);

        const { data } = await getTasks(
          {
            Q: !reset ? (name ? name : undefined) : undefined,
            TaskBoardId: !reset
              ? taskBoard
                ? taskBoard.value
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
    },
    actions: {
      setTask,
      setSelectedTask,
      setPageNumber,
      setPageSize,
      setName,
      setTaskBoard,
    },
    handlers: {
      getTasksList,
      getTaskById,
    },
  };

  return <TasksContext value={values}>{children}</TasksContext>;
};

export { TasksContext, TasksProvider };
