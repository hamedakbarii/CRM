import { useContext } from "react";
import { TasksContext } from "../";

const useTasksCtx = () => {
  const ctx = useContext(TasksContext);
  if (!ctx)
    throw new Error(
      "useTasksCtx must be used within TasksProvider"
    );

  return ctx;
};

export { useTasksCtx };
