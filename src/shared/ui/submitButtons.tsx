import { cn } from "@/shared/lib/utils/cn";
import { ButtonUI } from "./buttonUI";
interface SubmitButtonsProps {
  isShowCancelBtn?: Boolean;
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
    | "warning"
    | "black";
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
  isShowCancelBtn = true,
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
        color={submitColor === "black" ? undefined : submitColor}
        endIcon={submitEndIcon}
        startIcon={submitStartIcon}
        className="text-base !px-7 !py-1 !bg-gray-700 !min-w-25"
        onClick={onSubmit}
        sx={{
          ...(submitColor === "black" && {
            backgroundColor: "#000",
            color: "#fff",
            "&:hover": { backgroundColor: "#333" },
            fontSize: { xs: "10px !important", md: "16px !important" },
          }),
        }}
      >
        {submitLabel}
      </ButtonUI>
      {isShowCancelBtn && (
        <ButtonUI
          disabled={disabled || loading}
          color={cancelColor}
          endIcon={cancelEndIcon}
          startIcon={cancelStartIcon}
          onClick={onCancel}
          className="!text-base !px-7 !py-1 !min-w-25"
        >
          {cancelLabel}
        </ButtonUI>
      )}
    </div>
  );
};
