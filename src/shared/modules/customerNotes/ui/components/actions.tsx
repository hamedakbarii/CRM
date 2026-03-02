import { useState } from "react";
import toast from "@/shared/ui/toast";

import { deleteCustomerNote } from "../../services";
import { cn } from "@/shared/lib";

import { ButtonUI } from "@/shared/ui/buttonUI";
import { TooltipUI } from "@/shared/ui/tooltipUI";
import { useConfirm } from "@/app/providers/confirm/useConfirm";

import { useCustomerNotesCtx } from "../context/hooks";
import { AddCustomerNote } from "./addCustomerNote";
import { EditCustomerNote } from "./editCustomerNote";

import { ICONS } from "@/shared/constants/icons";

export const Actions = () => {
  const {
    states: { isLoading, selectedCustomerNote, customerNote },
    actions: { setSelectedCustomerNote, setCustomerNote },
    handlers: { getCustomerNotesList, getCustomerNoteById },
  } = useCustomerNotesCtx();

  const [actions, setActions] = useState({
    add: false,
    edit: false,
  });
  const confirm = useConfirm();

  const handleRemove = async () => {
    if (!selectedCustomerNote) return;

    await confirm({
      description: "آیا از حذف این یادداشت مطمئنید؟",
    }).then(async () => {
      const res = await deleteCustomerNote(selectedCustomerNote.customerNoteId);
      if (!res) return;

      const { message } = res;
      toast.success(message);
      getCustomerNotesList({});
      setSelectedCustomerNote(null);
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
            selectedCustomerNote && !isLoading && "text-sky-600"
          )}
        />
      ),
      onClick: () => {
        if (!selectedCustomerNote) return;

        setActions((prev) => ({ ...prev, edit: true }));
        getCustomerNoteById(selectedCustomerNote.customerNoteId);
      },
      disabled: !selectedCustomerNote || isLoading,
    },
    {
      label: "حذف",
      icon: (
        <ICONS.Remove
          className={cn(
            "size-5",
            selectedCustomerNote && !isLoading && "text-rose-600 "
          )}
        />
      ),
      onClick: handleRemove,
      disabled: !selectedCustomerNote || isLoading,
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
            disabled={a.disabled}
            onClick={a.onClick}
            className="!min-w-fit !p-1.5 !bg-transparent disabled:!bg-gray-300/50 opacity-60 hover:opacity-100 !border !border-gray-300 !shadow-sm"
          >
            {a.icon}
          </ButtonUI>
        </TooltipUI>
      ))}

      {actions.add && (
        <AddCustomerNote
          onClose={() =>
            setActions((prev) => ({
              ...prev,
              add: false,
            }))
          }
        />
      )}

      {actions.edit && customerNote && (
        <EditCustomerNote
          onClose={() => {
            setActions((prev) => ({
              ...prev,
              edit: false,
            }));
            setSelectedCustomerNote(null);
            setCustomerNote(null);
          }}
        />
      )}
    </div>
  );
};
