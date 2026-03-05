import { createContext, useState } from "react";

import { useAbortableCall } from "@/shared/hooks/useAbortableCall";
import { getTaskBoardContributers } from "../../services";

import { ICtxValue } from "./interface";
import { IGetTaskBoardContributersResponse } from "../../services/models/getTaskBoardContributers";

interface TaskBoardContributersProviderProps {
  taskBoardId: number;
  children: React.ReactNode;
}

const TaskBoardContributersContext = createContext<ICtxValue | null>(null);

const TaskBoardContributersProvider = ({
  taskBoardId,
  children,
}: TaskBoardContributersProviderProps) => {
  const [taskBoardContributersList, setTaskBoardContributersList] =
    useState<IGetTaskBoardContributersResponse | null>(null);
  const [selectedTaskBoardContributer, setSelectedTaskBoardContributer] =
    useState<IGetTaskBoardContributersResponse["list"][number] | null>(null);
  const [pageNumber, setPageNumber] = useState(1);
  const [pageSize, setPageSize] = useState(25);
  const [name, setName] = useState("");

  const {
    isPending: isGetTaskBoardContributersListLoading,
    onSubmit: getTaskBoardContributersList,
  } = useAbortableCall(
    async (values: { reset?: boolean }, { signal }) => {
      const { reset } = values;

      if (reset) {
        setPageNumber(1);
        setPageSize(25);
      }

      setSelectedTaskBoardContributer(null);

      const { data } = await getTaskBoardContributers(
        {
          Q: !reset ? (name ? name : undefined) : undefined,
          TaskBoardId: Number(taskBoardId),
          PageNumber: !reset ? pageNumber : 1,
          PageSize: !reset ? pageSize : 25,
        },
        { signal }
      );
      if (!data) return null;

      return data;
    },
    (data) => {
      setTaskBoardContributersList(data);
    },
    (error) => console.log("ERROR_IN_GETTING_SUPPORT_CONTRACTS_LIST", error)
  );

  const isLoading = isGetTaskBoardContributersListLoading;

  const values: ICtxValue = {
    states: {
      isLoading,
      taskBoardId,
      taskBoardContributersList,
      selectedTaskBoardContributer,
      pageNumber,
      pageSize,
      name,
    },
    actions: {
      setSelectedTaskBoardContributer,
      setPageNumber,
      setPageSize,
      setName,
    },
    handlers: {
      getTaskBoardContributersList,
    },
  };

  return (
    <TaskBoardContributersContext value={values}>
      {children}
    </TaskBoardContributersContext>
  );
};

export { TaskBoardContributersContext, TaskBoardContributersProvider };
