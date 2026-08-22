import { createContext, ReactNode, useState } from "react";
import { ICtxValue } from "./interface";

const SalesOpportunityActivityCtx = createContext<ICtxValue | null>(null);

const SalesOpportunityActivityProvider = ({
  children,
}: {
  children: ReactNode;
}) => {
  const [actions, setActions] = useState({
    add: false,
    edit: false,
    delete: false,
  });

  const [selectedActivity, setSelectedActivity] = useState<any>();

  const value: ICtxValue = {
    states: { actions, selectedActivity },
    actions: { setActions, setSelectedActivity },
    handlers: {},
  };

  return (
    <SalesOpportunityActivityCtx value={value}>
      {children}
    </SalesOpportunityActivityCtx>
  );
};

export { SalesOpportunityActivityProvider, SalesOpportunityActivityCtx };
