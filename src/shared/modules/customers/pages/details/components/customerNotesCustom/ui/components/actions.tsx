import { cn } from "@/shared/lib";

import { ButtonUI } from "@/shared/ui/buttonUI";
import { TooltipUI } from "@/shared/ui/tooltipUI";

import { useCustomerNotesCtx } from "../context/hooks";
import { AddCustomerNote } from "./addCustomerNote";

import { ICONS } from "@/shared/constants/icons";
import { useAppSelector } from "@/app/store/hooks/useAppSelector";

export const Actions = () => {
  const { userType } = useAppSelector((s) => s.user);
  const isAdmin = userType === 2;
  // console.log("isAdmin" , isAdmin , userType)

  const {
    states: { isLoading, actions },
    actions: { setActions },
    handlers: { getCustomerNotesList },
  } = useCustomerNotesCtx();

  const actionButtons = [
    {
      label: isAdmin ? "ادمین نمیتواند پیام بگذارد" : "افزودن",
      icon: (
        <ICONS.Add
          className={cn("size-5", !isLoading && !isAdmin && "text-green-600")}
        />
      ),
      onClick: () => !isAdmin && setActions((prev) => ({ ...prev, add: true })),
      disabled: isLoading || isAdmin,
    },
    {
      label: "بازنشانی",
      icon: (
        <ICONS.Refresh
          className={cn("size-5", isLoading ? "animate-spin" : "text-sky-600 ")}
        />
      ),
      onClick: () => getCustomerNotesList({ reset: true }),
      disabled: isLoading,
    },
  ];

  return (
    <div className="flex items-center gap-2">
      {actionButtons.map((a) => (
        <TooltipUI key={a.label} title={a.label} placement="bottom">
          <ButtonUI
            onClick={a.onClick}
            className={cn(
              "!min-w-fit !p-1.5 !bg-transparent disabled:!bg-gray-300/50 opacity-60 hover:opacity-100 !border !border-gray-300 !shadow-sm",
              a.disabled && "cursor-not-allowed",
            )}
          >
            {a.icon}
          </ButtonUI>
        </TooltipUI>
      ))}

      {actions.add && !isAdmin && (
        <AddCustomerNote
          onClose={() =>
            setActions((prev) => ({
              ...prev,
              add: false,
            }))
          }
        />
      )}
    </div>
  );
};
