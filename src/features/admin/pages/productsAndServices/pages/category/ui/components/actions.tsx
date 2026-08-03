import { cn } from "@/shared/lib";

import { ButtonUI } from "@/shared/ui/buttonUI";
import { TooltipUI } from "@/shared/ui/tooltipUI";

import { ICONS } from "@/shared/constants/icons";
import { useState } from "react";
import AddModal from "./addModal";
import { getAllProductCategories } from "../../services";
import { useProductsAndServicesCategoryCtx } from "../context/hooks";

export const Actions = () => {
  const {
    states: { isLoading },
  } = useProductsAndServicesCategoryCtx();

  const [actions, setActions] = useState({
    add: false,
  });

  const actionButtons = [
    {
      label: "افزودن",
      icon: <ICONS.Add className={cn("size-5 text-green-600")} />,
      onClick: () => setActions((prev) => ({ ...prev, add: true })),
      disabled: isLoading,
    },
    {
      label: "بازنشانی",
      icon: (
        <ICONS.Refresh
          className={cn(
            "size-5 " +
              (isLoading ? "text-gray-500 animate-spin" : "text-sky-600"),
          )}
        />
      ),
      onClick: () => getAllProductCategories(new AbortController().signal),
      disabled: isLoading,
    },
  ];

  return (
    <div className="flex items-center gap-2">
      {actionButtons.map((a) => (
        <TooltipUI key={a.label} title={a.label} placement="bottom">
          <ButtonUI
            onClick={a.onClick}
            className="!min-w-fit !p-1.5 !bg-transparent disabled:!bg-gray-300/50 opacity-60 hover:opacity-100 !border !border-gray-300 !shadow-sm"
          >
            {a.icon}
          </ButtonUI>
        </TooltipUI>
      ))}

      {actions.add && (
        <AddModal
          onClose={() => setActions((prev) => ({ ...prev, add: false }))}
        />
      )}
    </div>
  );
};
