import { useContext } from "react";
import { EmployeesContext } from "../";

const useEmployeesCtx = () => {
  const ctx = useContext(EmployeesContext);
  if (!ctx)
    throw new Error("useEmployeesCtx must be used within EmployeesProvider");

  return ctx;
};

export { useEmployeesCtx };
