import { useContext } from "react";
import { CustomerInvoicesContext } from "..";

const useCustomerLicenceCtx = () => {
  const ctx = useContext(CustomerInvoicesContext);
  if (!ctx)
    throw new Error(
      "useCustomerLicenceCtx must be used within CustomerContactsProvider"
    );

  return ctx;
};

export { useCustomerLicenceCtx };
