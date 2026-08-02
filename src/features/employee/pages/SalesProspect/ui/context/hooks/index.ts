import { useContext } from "react";
import { SalesProspectCtx } from "..";

const useSalesProspectCtx = () => {
  const ctx = useContext(SalesProspectCtx);
  if (!ctx)
    throw new Error(
      "useSalesProspectCtx must be used within SalesProspectProvider",
    );

  return ctx;
};

export { useSalesProspectCtx };
