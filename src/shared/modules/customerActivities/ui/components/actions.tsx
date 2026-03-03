import { useState } from "react";
import toast from "@/shared/ui/toast";

import { deleteCustomerActivity } from "../../services";
import { cn } from "@/shared/lib";

import { ButtonUI } from "@/shared/ui/buttonUI";
import { TooltipUI } from "@/shared/ui/tooltipUI";
import { useConfirm } from "@/app/providers/confirm/useConfirm";

import { useCustomerActivitiesCtx } from "../context/hooks";
import { AddCustomerActivity } from "./addCustomerActivity";
import { EditCustomerActivity } from "./editCustomerActivity";

import { ICONS } from "@/shared/constants/icons";

export const Actions = () => {
  const {
    states: { isLoading, selectedCustomerActivity, customerActivity },
    actions: { setSelectedCustomerActivity, setCustomerActivity },
    handlers: { getCustomerActivitiesList, getCustomerActivityById },
  } = useCustomerActivitiesCtx();

  const [actions, setActions] = useState({
    add: false,
    edit: false,
  });
  const confirm = useConfirm();

  const handleRemove = async () => {
    if (!selectedCustomerActivity) return;

    await confirm({
      description: "آیا از حذف این پیغام مطمئنید؟",
    }).then(async () => {
      const res = await deleteCustomerActivity(
        selectedCustomerActivity.customerActivityId
      );
      if (!res) return;

      const { message } = res;
      toast.success(message);
      getCustomerActivitiesList({});
      setSelectedCustomerActivity(null);
    });
  };

  const actionButtons = [
    {
      label: "افزودن",
      icon: (
        <ICONS.Add className={cn("size-5", !isLoading && "text-green-600")} />
      ),
      onClick: () => setActions((prev) => ({ ...prev, add: true })),
      disabled: isLoading,
    },
    {
      label: "ویرایش",
      icon: (
        <ICONS.Edit
          className={cn(
            "size-5",
            selectedCustomerActivity && !isLoading && "text-sky-600"
          )}
        />
      ),
      onClick: () => {
        if (!selectedCustomerActivity) return;

        setActions((prev) => ({ ...prev, edit: true }));
        getCustomerActivityById(selectedCustomerActivity.customerActivityId);
      },
      disabled: !selectedCustomerActivity || isLoading,
    },
    {
      label: "حذف",
      icon: (
        <ICONS.Remove
          className={cn(
            "size-5",
            selectedCustomerActivity && !isLoading && "text-rose-600 "
          )}
        />
      ),
      onClick: handleRemove,
      disabled: !selectedCustomerActivity || isLoading,
    },
    {
      label: "بازنشانی",
      icon: (
        <ICONS.Refresh
          className={cn("size-5", isLoading ? "animate-spin" : "text-sky-600 ")}
        />
      ),
      onClick: () => getCustomerActivitiesList({ reset: true }),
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
        <AddCustomerActivity
          onClose={() =>
            setActions((prev) => ({
              ...prev,
              add: false,
            }))
          }
        />
      )}

      {actions.edit && customerActivity && (
        <EditCustomerActivity
          onClose={() => {
            setActions((prev) => ({
              ...prev,
              edit: false,
            }));
            setSelectedCustomerActivity(null);
            setCustomerActivity(null);
          }}
        />
      )}
    </div>
  );
};
