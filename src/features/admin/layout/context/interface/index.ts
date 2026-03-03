import { Dispatch, SetStateAction } from "react";
import { ITabItems } from "../../types";

export interface ICtxValue {
  states: IStates;
  actions: IActions;
}

interface IStates {
  tabItems: ITabItems[];
}

interface IActions {
  setTabItems: Dispatch<SetStateAction<ITabItems[]>>;
}
