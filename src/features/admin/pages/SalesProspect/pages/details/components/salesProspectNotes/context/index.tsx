import { createContext, Dispatch, SetStateAction, useState } from "react";

interface ICtxValue {
  states: { actions: { add: boolean } };
  actions: { setActions: Dispatch<SetStateAction<{ add: boolean }>> };
  handlers: {};
}

const SalesProspectNotesContext = createContext<ICtxValue | null>(null);

const SalesProspectNotesProvider = ({
  children,
}: {
  children: React.ReactNode;
}) => {
  // eslint-disable-next-line react-hooks/rules-of-hooks
  const [actions, setActions] = useState({
    add: false,
  });

  const value = {
    states: { actions },
    actions: { setActions },
    handlers: {},
  };

  return (
    <SalesProspectNotesContext value={value}>
      {children}
    </SalesProspectNotesContext>
  );
};

// eslint-disable-next-line react-refresh/only-export-components
export { SalesProspectNotesContext, SalesProspectNotesProvider };
