import { useContext } from "react";
import { AccounntsCtx } from "..";

const useAccountCtx = () => {
  const ctx = useContext(AccounntsCtx);
  if (!ctx) throw new Error("useAccountCtx must be used within Accounts");

  return ctx;
};

export { useAccountCtx };
