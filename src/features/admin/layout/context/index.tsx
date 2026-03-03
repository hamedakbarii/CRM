import { createContext, useState } from "react";

import localStorageUtils from "@/shared/lib/utils/localStorage";

import { ICtxValue } from "./interface";
import { localStoragesName } from "@/shared/constants/enums";
import { ITabItems } from "../types";

const AdminLayoutContext = createContext<ICtxValue | null>(null);

const AdminLayoutProvider = ({ children }: { children: React.ReactNode }) => {
  const navigationTabs =
    (localStorageUtils.getItem(localStoragesName.navigationTabsKey) as
      | ITabItems[]
      | undefined) || [];

  const [tabItems, setTabItems] = useState<ITabItems[]>(navigationTabs);

  const value: ICtxValue = {
    states: {
      tabItems,
    },
    actions: { setTabItems },
  };

  return <AdminLayoutContext value={value}>{children}</AdminLayoutContext>;
};

export { AdminLayoutContext, AdminLayoutProvider };
