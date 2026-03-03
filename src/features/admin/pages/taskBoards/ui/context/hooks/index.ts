import { useContext } from "react";
import { TaskBoardsContext } from "../";

const useTaskBoardsCtx = () => {
  const ctx = useContext(TaskBoardsContext);
  if (!ctx)
    throw new Error("useTaskBoardsCtx must be used within TaskBoardsProvider");

  return ctx;
};

export { useTaskBoardsCtx };
