import { Dispatch, SetStateAction } from "react";
import { ITabItems } from "../types";

export interface ICtxValue {
  states: IStates;
  actions: IActions;
  handlers: IHandlers;
}

interface IStates {
  tabItems: ITabItems[];
}

interface IActions {
  setTabItems: Dispatch<SetStateAction<ITabItems[]>>;
}

interface IHandlers {
  onNavigate: (tab: { title: string; path: string }) => void;
  onCloseTab: (path: string) => void;
  clearTab: (rootPath: string) => void;
}
