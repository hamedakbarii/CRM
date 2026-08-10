import { useContext } from "react";
import { SalesOpportunityActivityCtx } from "..";

const useSalesOpportunityActivitiesCtx = () => {
  const ctx = useContext(SalesOpportunityActivityCtx);
  if (!ctx)
    throw new Error(
      "useSalesOpportunityActivitiesCtx must be used within SalesProspectActivities    Provider",
    );

  return ctx;
};

export { useSalesOpportunityActivitiesCtx };
