// src/app/routes/privateRoutes/admin/tasks/components/SidebarToggleButton.tsx
import { ICONS } from "@/shared/constants/icons";
import { ButtonUI } from "@/shared/ui/buttonUI";
import { TooltipUI } from "@/shared/ui/tooltipUI";

interface SidebarToggleButtonProps {
  onClick: () => void;
  disabled?: boolean;
}

export const SidebarToggleButton = ({
  onClick,
  disabled,
}: SidebarToggleButtonProps) => {
  if (disabled) {
    return null;
  }

  return (
    <TooltipUI title="منو" placement="bottom">
      <ButtonUI
        onClick={onClick}
        aria-label="Toggle Menu"
        className="!min-w-fit !p-1.5 !bg-transparent opacity-60 hover:opacity-100 !border !border-gray-300 !shadow-sm"
      >
        <ICONS.Menu className="size-5 text-gray-700" />
      </ButtonUI>
    </TooltipUI>
  );
};
