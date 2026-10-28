import { ICONS } from "@/shared/constants/icons";
import { cn } from "@/shared/lib";
import { useTasksCtx } from "@/shared/modules/tasks/ui/context/hooks";
import { ButtonUI } from "@/shared/ui/buttonUI";
import { TooltipUI } from "@/shared/ui/tooltipUI";
import { useSmsLogCtx } from "../context/hooks";

export default function Action() {
  const {
    states: { isLoading },
  } = useTasksCtx();

  const {
    handlers: { getSmsLogList },
  } = useSmsLogCtx();

  const actionButtons = [
    {
      label: "بازنشانی",
      icon: (
        <ICONS.Refresh
          className={cn("size-5", isLoading ? "animate-spin" : "text-sky-600 ")}
        />
      ),
      onClick: () => getSmsLogList,
      disabled: isLoading,
    },
  ];

  return (
    <div className="flex items-center gap-2">
      {actionButtons.map((a) => (
        <TooltipUI key={a.label} title={a.label} placement="bottom">
          <ButtonUI
            disabled={a.disabled}
            onClick={a.onClick}
            className="!min-w-fit !p-1.5 !bg-transparent disabled:!bg-gray-300/50 opacity-60 hover:opacity-100 !border !border-gray-300 !shadow-sm"
          >
            {a.icon}
          </ButtonUI>
        </TooltipUI>
      ))}
    </div>
  );
}
