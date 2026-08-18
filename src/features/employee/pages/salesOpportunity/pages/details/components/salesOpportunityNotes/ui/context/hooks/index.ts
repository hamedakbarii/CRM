import { useContext } from "react";
import { SalesOpportunityNotesCtx } from "..";

const useSalesOpportunityNotesCtx = () => {
  const ctx = useContext(SalesOpportunityNotesCtx);
  if (!ctx)
    throw new Error(
      "useSalesOpportunityNotesCtx must be used within salesOpportunityNotesProvider",
    );

  return ctx;
};

export { useSalesOpportunityNotesCtx };
