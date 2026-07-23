import { useState } from "react";

import { cn } from "@/shared/lib";
import { toPersianDigits } from "@/shared/lib/helper/dateTimeHelper";

import { ButtonUI } from "@/shared/ui/buttonUI";
import { TooltipUI } from "@/shared/ui/tooltipUI";
import { useTabCtx } from "@/app/providers/tabProvider/hooks";

import { useCustomersCtx } from "../context/hooks";
import { SendSms } from "./sendSms";

import { ICONS } from "@/shared/constants/icons";
import {
  AdminRoutes,
  AdminRoutesLabel,
} from "@/app/routes/privateRoutes/admin/types";

export const Actions = () => {
  const {
    states: { tabItems },
    handlers: { onNavigate },
  } = useTabCtx();
  const {
    states: { isLoading, selectedCustomer },
    handlers: { getCustomersList },
  } = useCustomersCtx();

  const [actions, setActions] = useState({
    sendSms: false,
  });

  const actionButtons = [
    {
      label: "افزودن",
      icon: (
        <ICONS.Add className={cn("size-5", !isLoading && "text-green-600")} />
      ),
      onClick: () => {
        // TODO: Write more advanced algorithm
        const newTabsLength =
          tabItems.filter((t) =>
            t.path.startsWith(`${AdminRoutes.NewCustomer}?n=`)
          ).length + 1;

        const path = `${AdminRoutes.NewCustomer}?n=${newTabsLength}`;
        const exist = tabItems.find((t) => t.path === path);
        if (!exist) {
          onNavigate({
            title: `${AdminRoutesLabel[AdminRoutes.NewCustomer]} ${
              newTabsLength ? `(${toPersianDigits(newTabsLength)})` : ""
            }`,
            path,
          });
        }
      },
      disabled: isLoading,
    },
    {
      label: "ویرایش",
      icon: (
        <ICONS.Edit
          className={cn(
            "size-5",
            selectedCustomer && !isLoading && "text-sky-600"
          )}
        />
      ),
      onClick: () => {
        if (!selectedCustomer) return;

        const path = `${AdminRoutes.Customers}/${selectedCustomer.customerId}`;
        const exist = tabItems.find((t) => t.path === path);
        if (!exist) {
          onNavigate({
            title: `${AdminRoutesLabel[AdminRoutes.EditCustomer]} ${
              selectedCustomer.centerName
            }`,
            path,
          });
        }
      },
      disabled: !selectedCustomer || isLoading,
    },
    {
      label: "ارسال پیامک",
      icon: (
        <ICONS.Consultation
          className={cn("size-5", !isLoading && "text-sky-600 ")}
        />
      ),
      onClick: () => {
        setActions((prev) => ({ ...prev, sendSms: true }));
      },
      disabled: isLoading,
    },
    {
      label: "بازنشانی",
      icon: (
        <ICONS.Refresh
          className={cn("size-5", isLoading ? "animate-spin" : "text-sky-600 ")}
        />
      ),
      onClick: () => getCustomersList({
        reset: true,
        productId: null
      }),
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

      {actions.sendSms && (
        <SendSms
          onClose={() => {
            setActions((prev) => ({ ...prev, sendSms: false }));
          }}
        />
      )}
    </div>
  );
};
