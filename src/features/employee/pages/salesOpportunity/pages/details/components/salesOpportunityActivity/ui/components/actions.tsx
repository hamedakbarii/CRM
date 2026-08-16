import { cn } from "@/shared/lib";

import { ButtonUI } from "@/shared/ui/buttonUI";
import { TooltipUI } from "@/shared/ui/tooltipUI";

import { ICONS } from "@/shared/constants/icons";
import { useState } from "react";
import EditActivity from "./editActivity";
import AddActivity from "./addActivity";

export const Actions = () => {
  const [actions, setActions] = useState({
    add: false,
    edit: false,
  });

  const actionButtons = [
    {
      icon: <ICONS.Add className={cn("size-5", "text-green-600")} />,
      onClick: () => setActions((prev) => ({ ...prev, add: true })),
      label: "افزودن فعالیت",
    },
  ];

  return (
    <div className="flex items-center gap-2">
      {actionButtons.map((a) => (
        <TooltipUI key={a.label} title={a.label} placement="bottom">
          <ButtonUI
            onClick={a.onClick}
            className={cn(
              "min-w-fit! p-1.5! bg-transparent! disabled:bg-gray-300/50! opacity-60 hover:opacity-100 border! border-gray-300! shadow-sm!",
            )}
          >
            {a.icon}
          </ButtonUI>
        </TooltipUI>
      ))}

      {actions.add && (
        <AddActivity
          onClose={() => setActions((prev) => ({ ...prev, add: false }))}
        />
      )}
      {actions.edit && <EditActivity />}
    </div>
  );
};
