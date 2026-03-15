import { useContext } from "react";
import { CustomersContext } from "../";

const useCustomersCtx = () => {
  const ctx = useContext(CustomersContext);
  if (!ctx)
    throw new Error("useCustomersCtx must be used within CustomersProvider");

  return ctx;
};

export { useCustomersCtx };
