import { createContext, useState, ReactNode, useCallback } from "react";

import { DialogUI } from "../../ui/dialogUI";
import { ButtonUI } from "../../ui/buttonUI";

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
        <div className="space-y-10 px-2 py-5 pb-3">
          <p className="text-lg lg:text-base text-justify">
            {state.description}{" "}
            {!state.canRollBack ? "(این عملیات غیرقابل بازگشت)" : ""}
          </p>
          <div className="flex flex-1 gap-2 justify-center">
            <ButtonUI
              color="success"
              onClick={handleConfirm}
              className="!text-base !px-6"
            >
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
