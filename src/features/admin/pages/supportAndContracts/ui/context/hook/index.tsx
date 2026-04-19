import { useContext } from "react";
import { SupportContractsContext } from "../index";

const useSupportContractsCtx = () => {
  const ctx = useContext(SupportContractsContext);
  if (!ctx)
    throw new Error(
      "useSupportContractsCtx must be used within CustomerContactsProvider"
    );

  return ctx;
};

export { useSupportContractsCtx };
