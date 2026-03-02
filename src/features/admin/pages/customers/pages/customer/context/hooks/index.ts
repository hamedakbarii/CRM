import { useContext } from "react";
import { CustomerContext } from "../";

const useCustomerCtx = () => {
  const ctx = useContext(CustomerContext);
  if (!ctx)
    throw new Error("useCustomerCtx must be used within CustomerProvider");

  return ctx;
};

export { useCustomerCtx };
