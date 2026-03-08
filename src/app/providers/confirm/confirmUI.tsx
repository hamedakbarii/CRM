import { createContext, useState, ReactNode, useCallback } from "react";

import { DialogUI } from "../../../shared/ui/dialogUI";
import { ButtonUI } from "../../../shared/ui/buttonUI";
import { ICONS } from "@/shared/constants/icons";

interface ConfirmOptions {
  description: string;
  submitLabel?: string;
  cancelLabel?: string;
  canRollBack?: boolean;
}

interface ConfirmContextType {
  confirm: (options: ConfirmOptions) => Promise<void>;
}

const ConfirmContext = createContext<ConfirmContextType | undefined>(undefined);

const ConfirmProvider = ({ children }: { children: ReactNode }) => {
  const [state, setState] = useState<{
    open: boolean;
    description: string;
    submitLabel?: string;
    cancelLabel?: string;
    canRollBack?: boolean;
    resolve?: () => void;
    reject?: () => void;
  }>({
    open: false,
    submitLabel: "تائید",
    cancelLabel: "لغو",
    description: "",
  });

  const confirm = useCallback((options: ConfirmOptions) => {
    return new Promise<void>((resolve, reject) => {
      setState((prev) => ({
        open: true,
        submitLabel: options.submitLabel ?? prev.submitLabel,
        cancelLabel: options.cancelLabel ?? prev.cancelLabel,
        description: options.description,
        canRollBack: options.canRollBack ?? prev.canRollBack,
        resolve,
        reject,
      }));
    });
  }, []);

  const handleClose = useCallback(() => {
    if (state.reject) state.reject();
    setState((s) => ({ ...s, open: false }));
  }, [state]);

  const handleConfirm = useCallback(() => {
    if (state.resolve) state.resolve();
    setState((s) => ({ ...s, open: false }));
  }, [state]);

  return (
    <ConfirmContext.Provider value={{ confirm }}>
      {children}
      <DialogUI open={state.open} onClose={handleClose} maxWidth="sm">
        <div className="flex flex-col items-center gap-y-10 px-2 py-5 pb-3">
          <ICONS.CircleAlert className="size-26 text-amber-500/80" />

          <div className="space-y-5">
            <p className="text-xl text-justify">{state.description} </p>
            <p className="text-sm text-center text-slate-500">
              {!state.canRollBack ? "این عملیات غیرقابل بازگشت است" : ""}
            </p>
          </div>

          <div className="flex flex-1 gap-2 justify-center">
            <ButtonUI onClick={handleConfirm} className="!text-base !px-6">
              {state.submitLabel}
            </ButtonUI>
            <ButtonUI
              color="error"
              onClick={handleClose}
              className="!text-base !px-6"
            >
              {state.cancelLabel}
            </ButtonUI>
          </div>
        </div>
      </DialogUI>
    </ConfirmContext.Provider>
  );
};

export { ConfirmProvider, ConfirmContext };
