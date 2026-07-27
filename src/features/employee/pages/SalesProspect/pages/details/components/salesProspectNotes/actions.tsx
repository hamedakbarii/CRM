import { ICONS } from "@/shared/constants/icons";
import { cn } from "@/shared/lib";
import { ButtonUI } from "@/shared/ui/buttonUI";
import { TooltipUI } from "@/shared/ui/tooltipUI";

export default function Actions() {
  const actionButtons = [
    {
      icon: <ICONS.Add className={cn("size-5", "text-green-600")} />,
      // onClick: () => !isAdmin && setActions((prev) => ({ ...prev, add: true })),
      // disabled: isLoading,
    },
    {
      label: "بازنشانی",
      icon: (
        <ICONS.Refresh
        // className={cn("size-5", isLoading ? "animate-spin" : "text-sky-600 ")}
        />
      ),
      // onClick: () => getCustomerNotesList({ reset: true }),
      // disabled: isLoading,
    },
  ];
  return (
    <div className="flex items-center gap-2">
      {actionButtons.map((a) => (
        <TooltipUI key={a.label} title={a.label} placement="bottom">
          <ButtonUI
            // onClick={a.onClick}
            className={cn(
              "!min-w-fit !p-1.5 !bg-transparent disabled:!bg-gray-300/50 opacity-60 hover:opacity-100 !border !border-gray-300 !shadow-sm",
              // a.disabled && "cursor-not-allowed",
            )}
          >
            {a.icon}
          </ButtonUI>
        </TooltipUI>
      ))}
    </div>
  );
}
