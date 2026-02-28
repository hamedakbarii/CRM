import { Dispatch, SetStateAction } from "react";
import { IGetUsersResponse } from "../../../services/models/getUsers";
import { IGetUserResponse } from "../../../services/models/getUser";

export interface ICtxValue {
  states: IStates;
  actions: IActions;
  handlers: IHandlers;
}

interface IStates {
  isLoading: boolean;
  usersList: IGetUsersResponse | null;
  user: IGetUserResponse | null;
  selectedUser: IGetUsersResponse["list"][number] | null;
  pageNumber: number;
  pageSize: number;
  name: string;
  email: string;
}
interface IActions {
  setUser: Dispatch<SetStateAction<IGetUserResponse | null>>;
  setSelectedUser: Dispatch<
    SetStateAction<IGetUsersResponse["list"][number] | null>
  >;
  setPageNumber: Dispatch<SetStateAction<number>>;
  setPageSize: Dispatch<SetStateAction<number>>;
  setName: Dispatch<SetStateAction<string>>;
  setEmail: Dispatch<SetStateAction<string>>;
}
interface IHandlers {
  getUsersList: (values: { reset?: boolean }) => void;
  getUserById: (id: number) => void;
}
