import { useContext } from "react";
import { CustomerActivitiesContext } from "..";

const useCustomerActivitiesCtx = () => {
  const ctx = useContext(CustomerActivitiesContext);
  if (!ctx)
    throw new Error(
      "useCustomerActivitiesCtx must be used within CustomerActivitiesProvider"
    );

  return ctx;
};

export { useCustomerActivitiesCtx };
