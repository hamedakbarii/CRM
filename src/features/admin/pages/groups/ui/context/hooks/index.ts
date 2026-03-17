import { useContext } from "react";
import { GroupsContext } from "..";

const useGroupsCtx = () => {
  const ctx = useContext(GroupsContext);
  if (!ctx)
    throw new Error("useGroupsCtx must be used within GroupsProvider");

  return ctx;
};

export { useGroupsCtx };
