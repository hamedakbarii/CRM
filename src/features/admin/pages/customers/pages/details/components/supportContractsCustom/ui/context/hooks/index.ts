import { useContext } from "react";
import { SupportContractsContext } from "../";

const useSupportContractsCtx = () => {
  const ctx = useContext(SupportContractsContext);
  if (!ctx)
    throw new Error(
      "useSupportContractsCtx must be used within SupportContractsProvider"
    );

  return ctx;
};

export { useSupportContractsCtx };
