import { cn } from "@/shared/lib";

import { toPersianDigits } from "@/shared/lib/helper/dateTimeHelper";

import { useTabCtx } from "@/app/providers/tabProvider/hooks";
import { ButtonUI } from "@/shared/ui/buttonUI";
import { TooltipUI } from "@/shared/ui/tooltipUI";

import { useTasksCtx } from "../context/hooks";

import { ICONS } from "@/shared/constants/icons";
import {
  AdminRoutes,
  AdminRoutesLabel,
} from "@/app/routes/privateRoutes/admin/types";
import { useEffect } from "react";
// import localStorageUtils from "@/shared/lib/utils/localStorage";
// import { localStoragesName } from "@/shared/constants/enums";

export const Actions = () => {
  const {
    states: { tabItems },
    handlers: { onNavigate },
  } = useTabCtx();
  const {
    states: { isLoading, customer },
    handlers: { getTasksList },
  } = useTasksCtx();

  useEffect(() => {
    console.log("customer==>", customer);
  }, [customer]);

  const actionButtons = [
    {
      label: "افزودن",
      icon: (
        <ICONS.Add className={cn("size-5", !isLoading && "text-green-600")} />
      ),
      onClick: () => {
        // TODO: Write more advanced algorithm
        const newTabsLength =
          tabItems.filter((t) => t.path.startsWith(`${AdminRoutes.NewTask}?n=`))
            .length + 1;

        const path = `${AdminRoutes.NewTask}?n=${newTabsLength}&customerId=${customer.id}&customerName=${customer.name}`;
        const exist = tabItems.find((t) => t.path === path);
        if (!exist) {
          onNavigate({
            title: `${AdminRoutesLabel[AdminRoutes.NewTask]} ${
              newTabsLength ? `(${toPersianDigits(newTabsLength)})` : ""
            }`,
            path,
          });
        }

        // const storedCustomers = localStorageUtils.getItem(
        //   localStoragesName.storedCustomerKey
        // ) as { id: number; name: string }[] | undefined;

        // const
        // localStorageUtils.setItem(
        //   localStoragesName.storedCustomerKey,
        //   customer
        // );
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
      onClick: getTasksList,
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
};
