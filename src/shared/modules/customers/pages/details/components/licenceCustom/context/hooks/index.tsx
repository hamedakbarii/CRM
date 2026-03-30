import { useContext } from "react";
import { CustomerLicensesContext } from "../";

const useCustomerLicenceCtx = () => {
  const ctx = useContext(CustomerLicensesContext);
  if (!ctx)
    throw new Error(
      "useCustomerLicenceCtx must be used within CustomerContactsProvider"
    );

  return ctx;
};

export { useCustomerLicenceCtx };
