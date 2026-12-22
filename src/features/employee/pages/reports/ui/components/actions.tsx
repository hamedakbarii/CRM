import { cn } from "@/shared/lib";
import { ICONS } from "@/shared/constants/icons";
import { ButtonUI } from "@/shared/ui/buttonUI";
import { TooltipUI } from "@/shared/ui/tooltipUI";

interface ActionsProps {
  isLoading: boolean;
  onAdd?: () => void;
  onRefresh: () => void;
}

export const Actions = ({ isLoading, onAdd, onRefresh }: ActionsProps) => {
  const actionButtons = [
    ...(onAdd
      ? [
          {
            label: "افزودن",
            icon: <ICONS.Add className={cn("size-5", "text-green-600")} />,
            onClick: onAdd,
            disabled: isLoading,
          },
        ]
      : []),
    {
      label: "بازنشانی",
      icon: (
        <ICONS.Refresh
          className={cn("size-5", isLoading ? "animate-spin" : "text-sky-600 ")}
        />
      ),
      onClick: onRefresh,
      disabled: isLoading,
    },
  ];

  return (
    <div className="flex items-center gap-2">
      {actionButtons.map((action) => (
        <TooltipUI
          key={action.label}
          title={action.label}
          placement="bottom"
        >
          <ButtonUI
            disabled={action.disabled}
            onClick={action.onClick}
            className="!min-w-fit !p-1.5 !bg-transparent disabled:!bg-gray-300/50 opacity-60 hover:opacity-100 !border !border-gray-300 !shadow-sm"
          >
            {action.icon}
          </ButtonUI>
        </TooltipUI>
      ))}
    </div>
  );
};
