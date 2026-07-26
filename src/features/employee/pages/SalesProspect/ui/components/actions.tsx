import { useTabCtx } from "@/app/providers/tabProvider/hooks";
import {
  EmployeeRoutes,
  EmployeeRoutesLabel,
} from "@/app/routes/privateRoutes/employee/types";
import { ICONS } from "@/shared/constants/icons";
import { cn } from "@/shared/lib";
import { toPersianDigits } from "@/shared/lib/helper/dateTimeHelper";
import { useState } from "react";
import { useSalesProspectCtx } from "../context/hooks";
import { TooltipUI } from "@/shared/ui/tooltipUI";
import { ButtonUI } from "@/shared/ui/buttonUI";
import AddSaleProspect from "./add";

export default function Actions() {
  const {
    states: { isLoading, selectedSalesProspect },
    handlers: { getSalesProspectList },
  } = useSalesProspectCtx();

  const {
    states: { tabItems },
    handlers: { onNavigate },
  } = useTabCtx();

  const [actions, setActions] = useState({
    add: false,
    edit: false,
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
            t.path.startsWith(`${EmployeeRoutes.NewSalesProspect}?n=`),
          ).length + 1;

        const path = `${EmployeeRoutes.NewSalesProspect}?n=${newTabsLength}`;
        const exist = tabItems.find((t) => t.path === path);
        if (!exist) {
          onNavigate({
            title: `${EmployeeRoutesLabel[EmployeeRoutes.NewSalesProspect]} ${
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
            selectedSalesProspect && !isLoading && "text-sky-600",
          )}
        />
      ),
      onClick: () => {
        if (!selectedSalesProspect) return;

        setActions((prev) => ({ ...prev, edit: true }));
        // getSalesProspectById(selectedSalesProspect.id);
      },
      disabled: !selectedSalesProspect || isLoading,
    },
    // {
    //   label: "حذف",
    //   icon: (
    //     <ICONS.Remove
    //       className={cn(
    //         "size-5",
    //         selectedTicket && !isLoading && "text-rose-600 "
    //       )}
    //     />
    //   ),
    //   onClick: handleRemove,
    //   disabled: !selectedTicket || isLoading,
    // },
    {
      label: "بازنشانی",
      icon: (
        <ICONS.Refresh
          className={cn("size-5", isLoading ? "animate-spin" : "text-sky-600 ")}
        />
      ),
      onClick: () => getSalesProspectList({ reset: true }),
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

      {actions.add && <AddSaleProspect />}
    </div>
  );
}
