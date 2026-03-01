import { useState } from "react";
import { useNavigate } from "react-router-dom";

import { deleteCustomer } from "../../services";
import { cn } from "@/shared/lib";

import toast from "@/shared/ui/toast";
import { ButtonUI } from "@/shared/ui/buttonUI";
import { TooltipUI } from "@/shared/ui/tooltipUI";
import { useConfirm } from "@/app/providers/confirm/useConfirm";

import { useCustomersCtx } from "../context/hooks";
import { AddCustomer } from "./addCustomer";
import { EditCustomer } from "./editCustomer";

import { ICONS } from "@/shared/constants/icons";

export const Actions = () => {
  const navigate = useNavigate();
  const {
    states: { isLoading, selectedCustomer, customer },
    actions: { setSelectedCustomer, setCustomer },
    handlers: { getCustomersList, getCustomerById },
  } = useCustomersCtx();

  const [actions, setActions] = useState({
    add: false,
    edit: false,
  });
  const confirm = useConfirm();

  const handleRemove = async () => {
    if (!selectedCustomer) return;

    await confirm({
      description: "آیا از حذف این مشتری مطمئنید؟",
    }).then(async () => {
      const res = await deleteCustomer(selectedCustomer.userId);
      if (!res) return;

      const { message } = res;
      toast.success(message);
      getCustomersList({});
      setSelectedCustomer(null);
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
            selectedCustomer && !isLoading && "text-sky-600"
          )}
        />
      ),
      onClick: () => {
        if (!selectedCustomer) return;

        setActions((prev) => ({ ...prev, edit: true }));
        getCustomerById(selectedCustomer.customerId);
      },
      disabled: !selectedCustomer || isLoading,
    },
    {
      label: "حذف",
      icon: (
        <ICONS.Remove
          className={cn(
            "size-5",
            selectedCustomer && !isLoading && "text-rose-600 "
          )}
        />
      ),
      onClick: handleRemove,
      disabled: !selectedCustomer || isLoading,
    },
    {
      label: "قرارداد پشتیبانی",
      icon: (
        <ICONS.Contract
          className={cn(
            "size-5",
            selectedCustomer && !isLoading && "text-sky-600"
          )}
        />
      ),
      onClick: () => {
        if (!selectedCustomer) return;

        const customerId = selectedCustomer.customerId;
        setSelectedCustomer(null);
        navigate(`/customers/${customerId}/support-contracts`);
      },
      disabled: !selectedCustomer || isLoading,
    },
    {
      label: "بازنشانی",
      icon: (
        <ICONS.Refresh
          className={cn("size-5", isLoading ? "animate-spin" : "text-sky-600 ")}
        />
      ),
      onClick: () => getCustomersList({ reset: true }),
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
        <AddCustomer
          onClose={() =>
            setActions((prev) => ({
              ...prev,
              add: false,
            }))
          }
        />
      )}

      {actions.edit && customer && (
        <EditCustomer
          onClose={() => {
            setActions((prev) => ({
              ...prev,
              edit: false,
            }));
            setSelectedCustomer(null);
            setCustomer(null);
          }}
        />
      )}
    </div>
  );
};
