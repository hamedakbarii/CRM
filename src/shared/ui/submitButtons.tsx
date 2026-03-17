import { cn } from "@/shared/lib/utils/cn";

import { ButtonUI } from "./buttonUI";

interface SubmitButtonsProps {
  loading?: boolean;
  disabled?: boolean;
  submitButtonType?: "reset" | "button" | "submit" | undefined;
  submitLabel?: string;
  submitColor?:
    | "primary"
    | "secondary"
    | "inherit"
    | "primary"
    | "success"
    | "error"
    | "info"
    | "warning";
  submitEndIcon?: React.ReactNode;
  submitStartIcon?: React.ReactNode;
  cancelEndIcon?: React.ReactNode;
  cancelStartIcon?: React.ReactNode;
  cancelLabel?: string;
  cancelColor?:
    | "primary"
    | "secondary"
    | "inherit"
    | "primary"
    | "success"
    | "error"
    | "info"
    | "warning";
  className?: string;
  onSubmit?: () => Promise<void> | void;
  onCancel?: () => Promise<void> | void;
}

export const SubmitButtons = ({
  loading,
  disabled,
  submitButtonType = "submit",
  submitColor = "primary",
  submitLabel = "ثبت",
  submitEndIcon,
  submitStartIcon,
  cancelEndIcon,
  cancelStartIcon,
  cancelColor = "error",
  cancelLabel = "لغو",
  className,
  onCancel,
  onSubmit,
}: SubmitButtonsProps) => {
  return (
    <div
      className={cn(
        "bg-inherit flex items-center justify-center gap-2 py-2 size-full",
        className
      )}
    >
      <ButtonUI
        loading={loading}
        disabled={disabled}
        type={submitButtonType}
        color={submitColor}
        endIcon={submitEndIcon}
        startIcon={submitStartIcon}
        className="!text-base !px-7 !py-1"
        onClick={onSubmit}
      >
        {submitLabel}
      </ButtonUI>
      <ButtonUI
        disabled={disabled || loading}
        color={cancelColor}
        endIcon={cancelEndIcon}
        startIcon={cancelStartIcon}
        onClick={onCancel}
        className="!text-base !px-7 !py-1"
      >
        {cancelLabel}
      </ButtonUI>
    </div>
  );
};
