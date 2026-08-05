import { useContext } from "react";
import { SalesOpportunityCtx } from "..";

const useSalesOpportunityCtx = () => {
  const ctx = useContext(SalesOpportunityCtx);
  if (!ctx)
    throw new Error(
      "useSalesOpportunityCtx must be used within SalesOpportunityProvider",
    );

  return ctx;
};

export { useSalesOpportunityCtx };
