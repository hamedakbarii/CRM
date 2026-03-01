import { useContext } from "react";
import { TaskBoardContributersContext } from "../";

const useTaskBoardContributersCtx = () => {
  const ctx = useContext(TaskBoardContributersContext);
  if (!ctx)
    throw new Error(
      "useTaskBoardContributersCtx must be used within TaskBoardContributersProvider"
    );

  return ctx;
};

export { useTaskBoardContributersCtx };
