import { Dispatch, SetStateAction } from "react";

export interface ICtxValue {
  states: IStates;
  actions: IActions;
  handlers: IHandlers;
}

interface IStates {
  isLoading: boolean;
}

interface IActions {
  setIsLoading: Dispatch<SetStateAction<boolean>>;
}

interface IHandlers {}
