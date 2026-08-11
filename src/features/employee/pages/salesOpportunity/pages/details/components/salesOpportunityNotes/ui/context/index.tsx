import { createContext, ReactNode } from "react";

interface ICtxValue {
  states: {};
  actions: {};
  handlers: {};
}

const SalesOpportunityNotesCtx = createContext<ICtxValue | null>(null);

const SalesOpportunityNotesProvider = ({
  children,
}: {
  children: ReactNode;
}) => {
  const value = {
    states: {},
    actions: {},
    handlers: {},
  };

  return (
    <SalesOpportunityNotesCtx value={value}>
      {children}
    </SalesOpportunityNotesCtx>
  );
};

export { SalesOpportunityNotesProvider, SalesOpportunityNotesCtx };
