import { useContext } from "react";
import { CustomerContactsContext } from "../";

const useCustomerContactsCtx = () => {
  const ctx = useContext(CustomerContactsContext);
  if (!ctx)
    throw new Error(
      "useCustomerContactsCtx must be used within CustomerContactsProvider"
    );

  return ctx;
};

export { useCustomerContactsCtx };
