import { createContext, useState } from "react";
import { IActivity, ICtxValue } from "./interface";
import { getProspectActivities } from "../../services";

const SalesProspectActivitiesContext = createContext<ICtxValue | null>(null);

const SalesProspectActivitiesProvider = ({
  children,
  onActivitiesUpdated,
}: {
  children: React.ReactNode;
  onActivitiesUpdated?: (activities: any[]) => void;
}) => {
  const [actions, setActions] = useState({
    add: false,
    edit: false,
    delete: false,
  });

  const [selectedActivity, setSelectedActivity] = useState<IActivity>();

  const [pageNumber, setPageNumber] = useState(1);
  const [pageSize, setPageSize] = useState(25);

  const getAllProspectActivities = async (id?: number) => {
    if (id === undefined || !Number.isFinite(id)) return;

    try {
      const response = await getProspectActivities(id);
      onActivitiesUpdated?.(response?.data?.list ?? response?.list ?? []);
    } catch (err) {
      console.log(err);
    }
  };

  const value: ICtxValue = {
    states: { actions, selectedActivity, pageSize, pageNumber },
    actions: { setActions, setSelectedActivity, setPageSize, setPageNumber },
    handlers: { getAllProspectActivities },
  };

  return (
    <SalesProspectActivitiesContext.Provider value={value}>
      {children}
    </SalesProspectActivitiesContext.Provider>
  );
};

export { SalesProspectActivitiesContext, SalesProspectActivitiesProvider };
