import { useContext } from "react";
import { CustomerNotesContext } from "../";

const useCustomerNotesCtx = () => {
  const ctx = useContext(CustomerNotesContext);
  if (!ctx)
    throw new Error(
      "useCustomerNotesCtx must be used within CustomerNotesProvider"
    );

  return ctx;
};

export { useCustomerNotesCtx };
