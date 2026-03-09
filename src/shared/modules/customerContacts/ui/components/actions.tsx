import { useState } from "react";
import toast from "@/shared/ui/toast";

import { deleteCustomerContact } from "../../services";
import { cn } from "@/shared/lib";

import { ButtonUI } from "@/shared/ui/buttonUI";
import { TooltipUI } from "@/shared/ui/tooltipUI";
import { useConfirm } from "@/app/providers/confirm/useConfirm";

import { useCustomerContactsCtx } from "../context/hooks";
import { AddCustomerContact } from "./addCustomerContact";
import { EditCustomerContact } from "./editCustomerContact";

import { ICONS } from "@/shared/constants/icons";

export const Actions = () => {
  const {
    states: { isLoading, selectedCustomerContact, customerContact },
    actions: { setSelectedCustomerContact, setCustomerContact },
    handlers: { getCustomerContactsList, getCustomerContactById },
  } = useCustomerContactsCtx();

  const [actions, setActions] = useState({
    add: false,
    edit: false,
  });
  const confirm = useConfirm();

  const handleRemove = async () => {
    if (!selectedCustomerContact) return;

    await confirm({
      description: "آیا از حذف این مخاطب مطمئنید؟",
    }).then(async () => {
      const res = await deleteCustomerContact(selectedCustomerContact.id);
      if (!res) return;

      const { message } = res;
      toast.success(message);
      getCustomerContactsList({});
      setSelectedCustomerContact(null);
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
            selectedCustomerContact && !isLoading && "text-sky-600"
          )}
        />
      ),
      onClick: () => {
        if (!selectedCustomerContact) return;

        setActions((prev) => ({ ...prev, edit: true }));
        getCustomerContactById(selectedCustomerContact.id);
      },
      disabled: !selectedCustomerContact || isLoading,
    },
    {
      label: "حذف",
      icon: (
        <ICONS.Remove
          className={cn(
            "size-5",
            selectedCustomerContact && !isLoading && "text-rose-600 "
          )}
        />
      ),
      onClick: handleRemove,
      disabled: !selectedCustomerContact || isLoading,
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
        <AddCustomerContact
          onClose={() =>
            setActions((prev) => ({
              ...prev,
              add: false,
            }))
          }
        />
      )}

      {actions.edit && customerContact && (
        <EditCustomerContact
          onClose={() => {
            setActions((prev) => ({
              ...prev,
              edit: false,
            }));
            setSelectedCustomerContact(null);
            setCustomerContact(null);
          }}
        />
      )}
    </div>
  );
};
