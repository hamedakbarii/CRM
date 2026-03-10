import { useContext } from "react";
import { TabContext } from "..";

const useTabCtx = () => {
  const ctx = useContext(TabContext);
  if (!ctx) throw new Error("useTabCtx must be used within TabProvider");

  return ctx;
};

export { useTabCtx };
