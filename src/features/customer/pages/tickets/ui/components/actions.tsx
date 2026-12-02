import { useState } from "react";
import { cn } from "@/shared/lib";
import { ButtonUI } from "@/shared/ui/buttonUI";
import { TooltipUI } from "@/shared/ui/tooltipUI";
import { useTicketsCtx } from "../context/hooks";
import { AddTicket } from "./addTicket";
import { EditTicket } from "./editTicket";
import { ICONS } from "@/shared/constants/icons";
import { useTabCtx } from "@/app/providers/tabProvider/hooks";
import {
  CustomerRoutes,
  CustomerRoutesLabel,
} from "@/app/routes/privateRoutes/customer/types";
import { toPersianDigits } from "@/shared/lib/helper/dateTimeHelper";

interface ActionsProps {
  onMenuClick: () => void;
}

export const Actions = ({ onMenuClick }: ActionsProps) => {
  const {
    states: {
      isLoading,
      //  selectedTicket,
      ticket,
    },
    actions: { setSelectedTicket, setTicket },
    handlers: {
      getTicketsList,
      //  getTicketById
    },
  } = useTicketsCtx();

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
      label: "منو",
      icon: (
        <ICONS.Menu className={cn("size-5", isLoading ? "" : "text-black")} />
      ),
      onClick: onMenuClick,
      disabled: isLoading,
    },
    {
      label: "افزودن",
      icon: (
        <ICONS.Add className={cn("size-5", !isLoading && "text-green-600")} />
      ),
      // onClick: () => setActions((prev) => ({ ...prev, add: true })),
      onClick: () => {
        const newTabsLength =
          tabItems.filter((t) =>
            t.path.startsWith(`${CustomerRoutes.NewTicket}?n=`),
          ).length + 1;

        const path = `${CustomerRoutes.NewTicket}?n=${newTabsLength}`;
        const exist = tabItems.find((t) => t.path === path);
        if (!exist) {
          onNavigate({
            title: `${CustomerRoutesLabel[CustomerRoutes.NewTicket]} ${
              newTabsLength ? `(${toPersianDigits(newTabsLength)})` : ""
            }`,
            path,
          });
        }
      },
      disabled: isLoading,
    },
    // {
    //   label: "ویرایش",
    //   icon: (
    //     <ICONS.Edit
    //       className={cn(
    //         "size-5",
    //         selectedTicket && !isLoading && "text-sky-600",
    //       )}
    //     />
    //   ),
    //   onClick: () => {
    //     if (!selectedTicket) return;

    //     setActions((prev) => ({ ...prev, edit: true }));
    //     getTicketById(selectedTicket.id);
    //   },
    //   disabled: !selectedTicket || isLoading,
    // },
    {
      label: "بازنشانی",
      icon: (
        <ICONS.Refresh
          className={cn("size-5", isLoading ? "animate-spin" : "text-sky-600 ")}
        />
      ),
      onClick: () => getTicketsList({ reset: true }),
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
            className="min-w-fit! p-1.5! bg-transparent! disabled:bg-gray-300/50! opacity-60 hover:opacity-100 border! border-gray-300! shadow-sm!"
          >
            {a.icon}
          </ButtonUI>
        </TooltipUI>
      ))}

      {actions.add && (
        <AddTicket
          onClose={() =>
            setActions((prev) => ({
              ...prev,
              add: false,
            }))
          }
        />
      )}

      {actions.edit && ticket && (
        <EditTicket
          onClose={() => {
            setActions((prev) => ({
              ...prev,
              edit: false,
            }));
            setSelectedTicket(null);
            setTicket(null);
          }}
        />
      )}
    </div>
  );
};
