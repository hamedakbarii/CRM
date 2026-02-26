import { useContext } from "react";
import { ContractsContext } from "../";

const useContractsCtx = () => {
  const ctx = useContext(ContractsContext);
  if (!ctx)
    throw new Error("useContractsCtx must be used within ContractsProvider");

  return ctx;
};

export { useContractsCtx };
