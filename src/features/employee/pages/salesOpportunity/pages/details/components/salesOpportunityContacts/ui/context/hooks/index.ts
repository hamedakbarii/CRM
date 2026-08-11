import { useContext } from "react";
import { SalesOpportunityContactsCtx } from "..";

const useSalesOpportunityContact = () => {
  const ctx = useContext(SalesOpportunityContactsCtx);
  if (!ctx)
    throw new Error(
      "useSalesOpportunityContactsCtx must be used within salesOpportunityProvider",
    );

  return ctx;
};

export { useSalesOpportunityContact };
