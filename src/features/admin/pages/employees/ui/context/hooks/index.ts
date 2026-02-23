import { useContext } from "react";
import { EmployeesContext } from "../";

const useEmployeesCtx = () => {
  const ctx = useContext(EmployeesContext);
  if (!ctx)
    throw new Error("useEmployeeCtx must be used within EmployeeProvider");

  return ctx;
};

export { useEmployeesCtx };
