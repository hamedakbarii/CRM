import { useState } from "react";
// import toast from "@/shared/ui/toast";

// import { deleteTicket } from "../../services";
import { cn } from "@/shared/lib";

import { ButtonUI } from "@/shared/ui/buttonUI";
import { TooltipUI } from "@/shared/ui/tooltipUI";
// import { useConfirm } from "@/app/providers/confirm/useConfirm";

import { useTicketsCtx } from "../context/hooks";
import { AddTicket } from "./addTicket";
import { EditTicket } from "./editTicket";

import { ICONS } from "@/shared/constants/icons";
import {
  EmployeeRoutes,
  EmployeeRoutesLabel,
} from "@/app/routes/privateRoutes/employee/types";
import { toPersianDigits } from "@/shared/lib/helper/dateTimeHelper";
import { useTabCtx } from "@/app/providers/tabProvider/hooks";

export const Actions = () => {
  const {
    states: { isLoading, selectedTicket, ticket },
    actions: { setSelectedTicket, setTicket },
    handlers: { getTicketsList, getTicketById },
  } = useTicketsCtx();

  const {
    states: { tabItems },
    handlers: { onNavigate },
  } = useTabCtx();

  const [actions, setActions] = useState({
    add: false,
    edit: false,
  });
  // const confirm = useConfirm();

  // const handleRemove = async () => {
  //   if (!selectedTicket) return;

  //   await confirm({
  //     description: "آیا از حذف این تیکت مطمئنید؟",
  //   }).then(async () => {
  //     const res = await deleteTicket(selectedTicket.id);
  //     if (!res) return;

  //     const { message } = res;
  //     toast.success(message);
  //     getTicketsList({});
  //     setSelectedTicket(null);
  //   });
  // };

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
            t.path.startsWith(`${EmployeeRoutes.NewTicket}?n=`),
          ).length + 1;

        const path = `${EmployeeRoutes.NewTicket}?n=${newTabsLength}`;
        const exist = tabItems.find((t) => t.path === path);
        if (!exist) {
          onNavigate({
            title: `${EmployeeRoutesLabel[EmployeeRoutes.NewTicket]} ${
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
            selectedTicket && !isLoading && "text-sky-600",
          )}
        />
      ),
      onClick: () => {
        if (!selectedTicket) return;

        setActions((prev) => ({ ...prev, edit: true }));
        getTicketById(selectedTicket.id);
      },
      disabled: !selectedTicket || isLoading,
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
            className="!min-w-fit !p-1.5 !bg-transparent disabled:!bg-gray-300/50 opacity-60 hover:opacity-100 !border !border-gray-300 !shadow-sm"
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
