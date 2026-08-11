import {
  createContext,
  Dispatch,
  ReactNode,
  SetStateAction,
  useState,
} from "react";

interface ICtxValue {
  states: { actions: { add: boolean } };
  actions: { setActions: Dispatch<SetStateAction<{ add: boolean }>> };
  handlers: {};
}

const SalesOpportunityContactsCtx = createContext<ICtxValue | null>(null);

const SalesOpportunityContactsProvider = ({
  children,
}: {
  children: ReactNode;
}) => {
  const [actions, setActions] = useState({
    add: false,
  });

  const value: ICtxValue = {
    states: { actions },
    actions: { setActions },
    handlers: {},
  };

  return (
    <SalesOpportunityContactsCtx value={value}>
      {children}
    </SalesOpportunityContactsCtx>
  );
};

export { SalesOpportunityContactsProvider, SalesOpportunityContactsCtx };
