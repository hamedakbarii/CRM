import { ICONS } from "@/shared/constants/icons";
import { cn } from "@/shared/lib";
import { TooltipUI } from "@/shared/ui/tooltipUI";
import { ButtonUI } from "@/shared/ui/buttonUI";
import { useProductsAndServicesCtx } from "../context/hooks";
import Add from "./add";

export default function Actions() {
  const {
    states: { actions },
    actions: { setActions },
    handlers: { getProductsListAsync },
  } = useProductsAndServicesCtx();

  const actionButtons = [
    {
      label: "افزودن",
      icon: <ICONS.Add className={cn("size-5 text-green-600")} />,
      onClick: () => setActions((prev) => ({ ...prev, add: true })),
      // disabled: isLoading,
    },
    {
      label: "بازنشانی",
      icon: <ICONS.Refresh className={cn("size-5  text-sky-600 ")} />,
      onClick: () => getProductsListAsync({ reset: true }),
      // disabled: isLoading,
    },
  ];

  return (
    <div className="flex items-center gap-2">
      {actionButtons.map((a) => (
        <TooltipUI key={a.label} title={a.label} placement="bottom">
          <ButtonUI
            // disabled={a.disabled}
            onClick={a.onClick}
            className="!min-w-fit !p-1.5 !bg-transparent disabled:!bg-gray-300/50 opacity-60 hover:opacity-100 !border !border-gray-300 !shadow-sm"
          >
            {a.icon}
          </ButtonUI>
        </TooltipUI>
      ))}

      {actions.add && (
        <Add onClose={() => setActions((prev) => ({ ...prev, add: false }))} />
      )}
    </div>
  );
}
