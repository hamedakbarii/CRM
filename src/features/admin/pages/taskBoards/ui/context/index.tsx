import { createContext, useState } from "react";

import { useAbortableCall } from "@/shared/hooks/useAbortableCall";
import { getTaskBoard, getTaskBoards } from "../../services";

import { ICtxValue } from "./interface";
import { IGetTaskBoardsResponse } from "../../services/models/getTaskBoards";
import { IGetTaskBoardResponse } from "../../services/models/getTaskBoard";

const TaskBoardsContext = createContext<ICtxValue | null>(null);

const TaskBoardsProvider = ({ children }: { children: React.ReactNode }) => {
  const [taskBoardsList, setTaskBoardsList] =
    useState<IGetTaskBoardsResponse | null>(null);
  const [taskBoard, setTaskBoard] = useState<IGetTaskBoardResponse | null>(
    null
  );
  const [selectedTaskBoard, setSelectedTaskBoard] = useState<
    IGetTaskBoardsResponse["list"][number] | null
  >(null);
  const [pageNumber, setPageNumber] = useState(1);
  const [pageSize, setPageSize] = useState(25);
  const [name, setName] = useState("");

  const { isPending: isGetTaskBoardsListLoading, onSubmit: getTaskBoardsList } =
    useAbortableCall(
      async (values: { reset?: boolean }, { signal }) => {
        const { reset } = values;

        if (reset) {
          setName("");
          setPageNumber(1);
          setPageSize(25);
        }

        setSelectedTaskBoard(null);

        const { data } = await getTaskBoards(
          {
            Q: !reset ? (name ? name : undefined) : undefined,
            PageNumber: !reset ? pageNumber : 1,
            PageSize: !reset ? pageSize : 25,
          },
          { signal }
        );
        if (!data) return null;

        return data;
      },
      (data) => {
        setTaskBoardsList(data);
      },
      (error) => console.log("ERROR_IN_GETTING_TASKBOARDS_LIST", error)
    );

  const { isPending: isGetTaskBoardLoading, onSubmit: getTaskBoardById } =
    useAbortableCall(
      async (id: number, { signal }) => {
        const { data } = await getTaskBoard(id, { signal });
        if (!data) return null;

        return data;
      },
      (data) => {
        setTaskBoard(data);
      },
      (error) => console.log("ERROR_IN_GETTING_TASKBOARD", error)
    );

  const isLoading = isGetTaskBoardsListLoading || isGetTaskBoardLoading;

  const values: ICtxValue = {
    states: {
      isLoading,
      taskBoardsList,
      taskBoard,
      selectedTaskBoard,
      pageNumber,
      pageSize,
      name,
    },
    actions: {
      setTaskBoard,
      setSelectedTaskBoard,
      setPageNumber,
      setPageSize,
      setName,
    },
    handlers: {
      getTaskBoardsList,
      getTaskBoardById,
    },
  };

  return <TaskBoardsContext value={values}>{children}</TaskBoardsContext>;
};

export { TaskBoardsContext, TaskBoardsProvider };
