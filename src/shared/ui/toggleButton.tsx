import { useAbortableCall } from "@/shared/hooks/useAbortableCall";

import { ButtonUI } from "./buttonUI";

interface ToggleButtonProps {
  currentStatus: boolean;
  onToggle: (newStatus: boolean, signal: AbortSignal) => Promise<void>;
}

export const ToggleButton = ({
  currentStatus,
  onToggle,
}: ToggleButtonProps) => {
  const { isPending, onSubmit: handleToggle } = useAbortableCall<void>(
    async ({ signal }) => await onToggle(!currentStatus, signal),
  );

  return (
    <ButtonUI
      loading={isPending}
      color={currentStatus ? "success" : "error"}
      onClick={(e) => {
        e.stopPropagation();
        handleToggle();
      }}
      className="!text-xs !py-0.5 !min-w-fit w-16"
    >
      {currentStatus ? "فعال" : "غیرفعال"}
    </ButtonUI>
  );
};
