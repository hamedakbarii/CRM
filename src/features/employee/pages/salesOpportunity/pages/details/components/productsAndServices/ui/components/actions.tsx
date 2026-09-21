import { ICONS } from "@/shared/constants/icons";
import { cn } from "@/shared/lib";
import { ButtonUI } from "@/shared/ui/buttonUI";
import { TooltipUI } from "@/shared/ui/tooltipUI";
import { useState } from "react";
import AddModal from "./addModal";

export default function Actions({ onAdd }: { onAdd: (items: any[]) => void }) {
  const [actions, setActions] = useState({
    add: false,
  });

  const actionButtons = [
    {
      label: "افزودن",
      icon: <ICONS.Add className={cn("size-5 text-green-600")} />,
      onClick: () => setActions((prev) => ({ ...prev, add: true })),
      //   disabled: isLoading,
    },
  ];

  return (
    <div className="flex items-center gap-2 p-2">
      {actionButtons.map((a) => (
        <TooltipUI key={a.label} title={a.label} placement="bottom">
          <ButtonUI
            //   disabled={a.disabled}
            onClick={a.onClick}
            className="!min-w-fit !p-1.5 !bg-transparent disabled:!bg-gray-300/50 opacity-60 hover:opacity-100 !border !border-gray-300 !shadow-sm"
          >
            {a.icon}
          </ButtonUI>
        </TooltipUI>
      ))}

      {actions.add && (
        <AddModal
          onSubmit={onAdd}
          onClose={() => setActions((prev) => ({ ...prev, add: false }))}
        />
      )}
    </div>
  );
}
