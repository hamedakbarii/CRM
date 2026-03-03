import { useContext } from "react";
import { TaskLabelsContext } from "../";

const useTaskLabelsCtx = () => {
  const ctx = useContext(TaskLabelsContext);
  if (!ctx)
    throw new Error("useTaskLabelsCtx must be used within TaskLabelsProvider");

  return ctx;
};

export { useTaskLabelsCtx };
