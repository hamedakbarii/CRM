import { useContext } from "react";
import { AdminLayoutContext } from "..";

const useAdminLayoutCtx = () => {
  const ctx = useContext(AdminLayoutContext);
  if (!ctx)
    throw new Error(
      "useAdminLayoutCtx must be used within AdminLayoutProvider"
    );

  return ctx;
};

export { useAdminLayoutCtx };
