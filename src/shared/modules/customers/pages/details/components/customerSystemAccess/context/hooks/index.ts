import { useContext } from "react";
import { CustomerSystemAccessContext } from "../index";
import { ICtxValue } from "../interface";

export const useCustomerSystemAccessCtx = () => {
    const context = useContext(CustomerSystemAccessContext);
    if (!context) {
        throw new Error(
            "useCustomerSystemAccessCtx must be used within CustomerSystemAccessProvider"
        );
    }
    return context as ICtxValue;
};