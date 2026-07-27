import { createContext, useState } from "react";

interface ICtxValue {
  states: { actions: { add: boolean } };
  actions: {
    setActions: React.Dispatch<React.SetStateAction<{ add: boolean }>>;
  };
  handlers: {};
}

const SalesProspectActivitiesContext = createContext<ICtxValue | null>(null);

const SalesProspectActivitiesProvider = ({
  children,
}: {
  children: React.ReactNode;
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
    <SalesProspectActivitiesContext value={value}>
      {children}
    </SalesProspectActivitiesContext>
  );
};

export { SalesProspectActivitiesContext, SalesProspectActivitiesProvider };
