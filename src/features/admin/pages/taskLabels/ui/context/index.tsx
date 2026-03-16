import { createContext, useState } from "react";

import { useAbortableCall } from "@/shared/hooks/useAbortableCall";
import { getTaskLabel, getTaskLabels } from "../../services";

import { ICtxValue } from "./interface";
import { IGetTaskLabelsResponse } from "../../services/models/getTaskLabels";
import { IGetTaskLabelResponse } from "../../services/models/getTaskLabel";
import { IAutoCompleteUIOptions } from "@/shared/ui/autoCompleteUI";

const TaskLabelsContext = createContext<ICtxValue | null>(null);

const TaskLabelsProvider = ({ children }: { children: React.ReactNode }) => {
  const [taskLabelsList, setTaskLabelsList] =
    useState<IGetTaskLabelsResponse | null>(null);
  const [taskLabel, setTaskLabel] = useState<IGetTaskLabelResponse | null>(
    null
  );
  const [selectedTaskLabel, setSelectedTaskLabel] = useState<
    IGetTaskLabelsResponse["list"][number] | null
  >(null);
  const [pageNumber, setPageNumber] = useState(1);
  const [pageSize, setPageSize] = useState(25);
  const [name, setName] = useState("");
  const [taskBoard, setTaskBoard] = useState<IAutoCompleteUIOptions<
    string,
    number
  > | null>(null);

  const { isPending: isGetTaskLabelsListLoading, onSubmit: getTaskLabelsList } =
    useAbortableCall(
      async (values: { reset?: boolean }, { signal }) => {
        const { reset } = values;

        if (reset) {
          setName("");
          setTaskBoard(null);
          setPageNumber(1);
          setPageSize(25);
        }

        setSelectedTaskLabel(null);

        const { data } = await getTaskLabels(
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
        setTaskLabelsList(data);
      },
      (error) => console.log("ERROR_IN_GETTING_TASK_LABELS_LIST", error)
    );

  const { isPending: isGetTaskLabelLoading, onSubmit: getTaskLabelById } =
    useAbortableCall(
      async (id: number, { signal }) => {
        const { data } = await getTaskLabel(id, { signal });
        if (!data) return null;

        return data;
      },
      (data) => {
        setTaskLabel(data);
      },
      (error) => console.log("ERROR_IN_GETTING_TASK_LABEL", error)
    );

  const isLoading = isGetTaskLabelsListLoading || isGetTaskLabelLoading;

  const values: ICtxValue = {
    states: {
      isLoading,
      taskLabelsList,
      taskLabel,
      selectedTaskLabel,
      pageNumber,
      pageSize,
      name,
      taskBoard,
    },
    actions: {
      setTaskLabel,
      setSelectedTaskLabel,
      setPageNumber,
      setPageSize,
      setName,
      setTaskBoard,
    },
    handlers: {
      getTaskLabelsList,
      getTaskLabelById,
    },
  };

  return <TaskLabelsContext value={values}>{children}</TaskLabelsContext>;
};

export { TaskLabelsContext, TaskLabelsProvider };
