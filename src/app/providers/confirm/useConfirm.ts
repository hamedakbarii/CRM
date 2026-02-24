import { useContext } from "react";
import { ConfirmContext } from "./confirmUI";

const useConfirm = () => {
  const ctx = useContext(ConfirmContext);
  if (!ctx) {
    throw new Error("useConfirm must be used within a ConfirmProvider.");
  }
  return ctx.confirm;
};

export { useConfirm };
