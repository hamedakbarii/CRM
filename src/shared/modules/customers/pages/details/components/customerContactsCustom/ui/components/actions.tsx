import { cn } from "@/shared/lib";

import { ButtonUI } from "@/shared/ui/buttonUI";
import { TooltipUI } from "@/shared/ui/tooltipUI";

import { useCustomerContactsCtx } from "../context/hooks";
import { AddCustomerContact } from "./addCustomerContact";

import { ICONS } from "@/shared/constants/icons";

const MAX_CUSTOMER_CONTACTS = 3;

export const Actions = () => {
  const {
    states: { isLoading, actions, customerContactsList },
    actions: { setActions },
    handlers: { getCustomerContactsList },
  } = useCustomerContactsCtx();

  const contactsCount = Array.isArray(customerContactsList)
    ? customerContactsList.length
    : customerContactsList
      ? 1
      : 0;
  const hasReachedContactsLimit = contactsCount >= MAX_CUSTOMER_CONTACTS;

  const actionButtons = [
    {
      label: "افزودن",
      icon: (
        <ICONS.Add className={cn("size-5", !isLoading && "text-green-600")} />
      ),
      onClick: () => setActions((prev) => ({ ...prev, add: true })),
      disabled: isLoading,
      hidden: hasReachedContactsLimit,
    },
    {
      label: "بازنشانی",
      icon: (
        <ICONS.Refresh
          className={cn("size-5", isLoading ? "animate-spin" : "text-sky-600 ")}
        />
      ),
      onClick: () => getCustomerContactsList({ reset: true }),
      disabled: isLoading,
      hidden: false,
    },
  ].filter((action) => !action.hidden);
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

      {actions.add && (
        <AddCustomerContact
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
