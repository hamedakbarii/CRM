import { createContext, useState } from "react";

interface ICtxValue {
  states: {
    actions: { add: boolean; edit: boolean; delete: boolean };
    selectedActivity;
  };
  actions: {
    setActions: React.Dispatch<
      React.SetStateAction<{ add: boolean; edit: boolean; delete: boolean }>
    >;
    setSelectedActivity: React.Dispatch<React.SetStateAction<any>>;
  };
}

const SalesProspectActivitiesContext = createContext<ICtxValue | null>(null);

const SalesProspectActivitiesProvider = ({
  children,
}: {
  children: React.ReactNode;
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
  };

  return (
    <SalesProspectActivitiesContext value={value}>
      {children}
    </SalesProspectActivitiesContext>
  );
};

export { SalesProspectActivitiesContext, SalesProspectActivitiesProvider };
