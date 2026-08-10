import { Dispatch, SetStateAction } from "react";

interface ICtxValue {
  states: IStates;
  actions: IActions;
  handlers: IHandlers;
}

interface IStates {
  actions: {
    add: boolean;
    edit: boolean;
  };
  selectedActivity: any;
}

interface IActions {
  setActions: Dispatch<SetStateAction<{ add: boolean; edit: boolean }>>;
  setSelectedActivity: Dispatch<SetStateAction<any>>;
}

interface IHandlers {}

export { ICtxValue };
