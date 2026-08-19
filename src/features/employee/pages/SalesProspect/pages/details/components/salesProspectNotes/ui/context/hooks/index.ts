import { useContext } from "react";
import { SalesProspectNotesContext } from "..";

const useSalesProspectNotesCtx = () => {
  const ctx = useContext(SalesProspectNotesContext);
  if (!ctx)
    throw new Error(
      "useSalesProspectNotesCtx must be used within SalesProspectNotesProvider",
    );

  return ctx;
};

export { useSalesProspectNotesCtx };
