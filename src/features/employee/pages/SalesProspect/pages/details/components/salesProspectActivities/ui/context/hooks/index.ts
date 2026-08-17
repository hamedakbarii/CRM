import { useContext } from "react";
import { SalesProspectActivitiesContext } from "..";

const useSalesProspectActivitiesCtx = () => {
  const ctx = useContext(SalesProspectActivitiesContext);
  if (!ctx)
    throw new Error(
      "useSalesProspectActivitiesCtx must be used within SalesProspectActivities    Provider",
    );

  return ctx;
};

export { useSalesProspectActivitiesCtx };
