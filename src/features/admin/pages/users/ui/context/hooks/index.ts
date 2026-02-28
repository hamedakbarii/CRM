import { useContext } from "react";
import { UsersContext } from "../";

const useUsersCtx = () => {
  const ctx = useContext(UsersContext);
  if (!ctx)
    throw new Error("useUsersCtx must be used within UsersProvider");

  return ctx;
};

export { useUsersCtx };
