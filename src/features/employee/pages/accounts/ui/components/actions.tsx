import { cn } from "@/shared/lib";

import { ButtonUI } from "@/shared/ui/buttonUI";
import { TooltipUI } from "@/shared/ui/tooltipUI";

import { ICONS } from "@/shared/constants/icons";
import { useAccountCtx } from "../context/hooks";
import AddAccount from "./addAccount";

export const Actions = () => {
  const {
    states: { actions, isLoading },
    actions: { setActions },
    handlers: { getAllAccountsAsync },
  } = useAccountCtx();

  const actionButtons = [
    {
      icon: <ICONS.Add className={cn("size-5", "text-green-600")} />,
      onClick: () => setActions((prev) => ({ ...prev, add: true })),
      label: "افزودن فعالیت",
      disabled: isLoading,
    },
    {
      icon: (
        <ICONS.Refresh
          className={cn("size-5", isLoading ? "animate-spin" : "text-sky-600 ")}
        />
      ),
      onClick: () => getAllAccountsAsync(),
      label: "بازنشانی",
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

      {actions?.add && (
        <AddAccount
          onClose={() => setActions((prev) => ({ ...prev, add: false }))}
        />
      )}
    </div>
  );
};
