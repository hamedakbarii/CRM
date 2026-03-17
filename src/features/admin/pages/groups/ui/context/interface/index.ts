import { Dispatch, SetStateAction } from "react";
import { IGetGroupsResponse } from "../../../services/models/getGroups";
import { IGetGroupResponse } from "../../../services/models/getGroup";

export interface ICtxValue {
  states: IStates;
  actions: IActions;
  handlers: IHandlers;
}

interface IStates {
  isLoading: boolean;
  groupsList: IGetGroupsResponse | null;
  group: IGetGroupResponse | null;
  selectedGroup: IGetGroupsResponse["list"][number] | null;
  pageNumber: number;
  pageSize: number;
  name: string;
}
interface IActions {
  setGroup: Dispatch<SetStateAction<IGetGroupResponse | null>>;
  setSelectedGroup: Dispatch<
    SetStateAction<IGetGroupsResponse["list"][number] | null>
  >;
  setPageNumber: Dispatch<SetStateAction<number>>;
  setPageSize: Dispatch<SetStateAction<number>>;
  setName: Dispatch<SetStateAction<string>>;
}
interface IHandlers {
  getGroupsList: (values: { reset?: boolean }) => void;
  getGroupById: (id: number) => void;
}
