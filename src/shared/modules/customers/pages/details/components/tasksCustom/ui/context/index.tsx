import { createContext, useState } from "react";

import { useAbortableCall } from "@/shared/hooks/useAbortableCall";
import { getTasks } from "@/shared/modules/tasks/services";

import { ICtxValue } from "./interface";
import { IGetTasksResponse } from "@/shared/modules/tasks/services/models/getTasks";

interface TasksProviderProps {
  customer: { id: number; name: string };
  children: React.ReactNode;
}

const TasksContext = createContext<ICtxValue | null>(null);

const TasksProvider = ({ customer, children }: TasksProviderProps) => {
  const [tasksList, setTasksList] = useState<IGetTasksResponse | null>(null);
  const [pageNumber, setPageNumber] = useState(1);
  const [pageSize, setPageSize] = useState(25);

  const { isPending: isGetTasksListLoading, onSubmit: getTasksList } =
    useAbortableCall(
      async ({ signal }) => {
        const { data } = await getTasks(
          {
            CustomerIds: [customer.id],

            PageNumber: pageNumber,
            PageSize: pageSize,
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

  const isLoading = isGetTasksListLoading;

  const values: ICtxValue = {
    states: {
      isLoading,
      customer,
      tasksList,
      pageNumber,
      pageSize,
    },
    actions: {
      setPageNumber,
      setPageSize,
    },
    handlers: {
      getTasksList,
    },
  };

  return <TasksContext value={values}>{children}</TasksContext>;
};

export { TasksContext, TasksProvider };
