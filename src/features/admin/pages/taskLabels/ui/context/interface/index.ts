import { Dispatch, SetStateAction } from "react";
import { IGetTaskLabelsResponse } from "../../../services/models/getTaskLabels";
import { IGetTaskLabelResponse } from "../../../services/models/getTaskLabel";
import { IAutoCompleteUIOptions } from "@/shared/ui/autoCompleteUI";

export interface ICtxValue {
  states: IStates;
  actions: IActions;
  handlers: IHandlers;
}

interface IStates {
  isLoading: boolean;
  taskLabelsList: IGetTaskLabelsResponse | null;
  taskLabel: IGetTaskLabelResponse | null;
  selectedTaskLabel: IGetTaskLabelsResponse["list"][number] | null;
  pageNumber: number;
  pageSize: number;
  name: string;
  taskBoard: IAutoCompleteUIOptions<string, number> | null;
}
interface IActions {
  setTaskLabel: Dispatch<SetStateAction<IGetTaskLabelResponse | null>>;
  setSelectedTaskLabel: Dispatch<
    SetStateAction<IGetTaskLabelsResponse["list"][number] | null>
  >;
  setPageNumber: Dispatch<SetStateAction<number>>;
  setPageSize: Dispatch<SetStateAction<number>>;
  setName: Dispatch<SetStateAction<string>>;
  setTaskBoard: Dispatch<
    SetStateAction<IAutoCompleteUIOptions<string, number> | null>
  >;
}
interface IHandlers {
  getTaskLabelsList: (values: { reset?: boolean }) => void;
  getTaskLabelById: (id: number) => void;
}
