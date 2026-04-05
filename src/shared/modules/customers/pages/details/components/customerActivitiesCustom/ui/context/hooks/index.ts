import { useContext } from "react";
import { CustomerActivitiesContext } from "../index";
import { ICtxValue } from "../interface";

export const useCustomerActivitiesCtx = () => {
  const context = useContext(CustomerActivitiesContext);
  if (!context) {
    throw new Error(
      "useCustomerActivitiesCtx must be used within CustomerActivitiesProvider"
    );
  }
  return context as ICtxValue & { onActivityChange?: () => void };
};