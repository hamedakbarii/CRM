import { createContext, useState } from "react";
import { useNavigate } from "react-router-dom";

import localStorageUtils from "@/shared/lib/utils/localStorage";

import { ICtxValue } from "./interface";
import { localStoragesName } from "@/shared/constants/enums";
import { ITabItems } from "./types";
import { AdminRoutes } from "@/app/routes/privateRoutes/admin/types";

const TabContext = createContext<ICtxValue | null>(null);

const TabProvider = ({ children }: { children: React.ReactNode }) => {
  const navigate = useNavigate();
  const navigationTabs =
    (localStorageUtils.getItem(localStoragesName.navigationTabsKey) as
      | ITabItems[]
      | undefined) || [];

  const [tabItems, setTabItems] = useState<ITabItems[]>(navigationTabs);

  const onNavigate = (tab: { title: string; path: string }) => {
    const { title, path } = tab;
    const exist = tabItems.find((t) => t.path === path);
    if (!exist) {
      setTabItems((prev) => [
        ...prev,
        {
          title,
          path,
        },
      ]);
    }

    navigate(path);
  };

  const onCloseTab = (path: string) => {
    const newTabs = tabItems.filter((t) => t.path !== path);
    const lastItem = newTabs.at(-1);
    // console.log("--path:", path);

    if ((path = AdminRoutes.NewTask)) {
      localStorageUtils.removeItem("create-task-draft");
    }

    setTabItems(newTabs);
    navigate(lastItem ? lastItem.path : AdminRoutes.Home);
  };

  const clearTab = (rootPath: string) => {
    localStorageUtils.removeItem(localStoragesName.navigationTabsKey);
    setTabItems([]);
    navigate(rootPath, { replace: true });
  };

  const value: ICtxValue = {
    states: { tabItems },
    actions: { setTabItems },
    handlers: {
      onNavigate,
      onCloseTab,
      clearTab,
    },
  };

  return <TabContext value={value}>{children}</TabContext>;
};

export { TabContext, TabProvider };
