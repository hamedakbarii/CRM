import { useContext } from "react";
import { TicketsContext } from "..";

const useTicketsCtx = () => {
  const ctx = useContext(TicketsContext);
  if (!ctx)
    throw new Error(
      "useTicketsCtx must be used within TicketsProvider"
    );

  return ctx;
};

export { useTicketsCtx };
