import { useState } from "react";
import toast from "@/shared/ui/toast";

import { deleteSupportContract } from "../../services";
import { cn } from "@/shared/lib";

import { ButtonUI } from "@/shared/ui/buttonUI";
import { TooltipUI } from "@/shared/ui/tooltipUI";
import { useConfirm } from "@/app/providers/confirm/useConfirm";

import { useSupportContractsCtx } from "../context/hooks";
import { AddSupportContract } from "./addSupportContract";
import { EditSupportContract } from "./editSupportContract";

import { ICONS } from "@/shared/constants/icons";

export const Actions = () => {
  const {
    states: { isLoading, selectedSupportContract, supportContract },
    actions: { setSelectedSupportContract, setSupportContract },
    handlers: { getSupportContractsList, getSupportContractById },
  } = useSupportContractsCtx();

  const [actions, setActions] = useState({
    add: false,
    edit: false,
  });
  const confirm = useConfirm();

  const handleRemove = async () => {
    if (!selectedSupportContract) return;

    await confirm({
      description: "آیا از حذف این قرارداد پشتیبانی مطمئنید؟",
    }).then(async () => {
      const res = await deleteSupportContract(selectedSupportContract.id);
      if (!res) return;

      const { message } = res;
      toast.success(message);
      getSupportContractsList({});
      setSelectedSupportContract(null);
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
            selectedSupportContract && !isLoading && "text-sky-600"
          )}
        />
      ),
      onClick: () => {
        if (!selectedSupportContract) return;

        setActions((prev) => ({ ...prev, edit: true }));
        getSupportContractById(selectedSupportContract.id);
      },
      disabled: !selectedSupportContract || isLoading,
    },
    {
      label: "حذف",
      icon: (
        <ICONS.Remove
          className={cn(
            "size-5",
            selectedSupportContract && !isLoading && "text-rose-600 "
          )}
        />
      ),
      onClick: handleRemove,
      disabled: !selectedSupportContract || isLoading,
    },
    {
      label: "بازنشانی",
      icon: (
        <ICONS.Refresh
          className={cn("size-5", isLoading ? "animate-spin" : "text-sky-600 ")}
        />
      ),
      onClick: () => getSupportContractsList({ reset: true }),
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
        <AddSupportContract
          onClose={() =>
            setActions((prev) => ({
              ...prev,
              add: false,
            }))
          }
        />
      )}

      {actions.edit && supportContract && (
        <EditSupportContract
          onClose={() => {
            setActions((prev) => ({
              ...prev,
              edit: false,
            }));
            setSelectedSupportContract(null);
            setSupportContract(null);
          }}
        />
      )}
    </div>
  );
};
