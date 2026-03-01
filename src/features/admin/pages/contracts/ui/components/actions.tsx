import { useState } from "react";
import toast from "@/shared/ui/toast";

import { deleteContract } from "../../services";
import { cn } from "@/shared/lib";

import { ButtonUI } from "@/shared/ui/buttonUI";
import { TooltipUI } from "@/shared/ui/tooltipUI";
import { useConfirm } from "@/app/providers/confirm/useConfirm";

import { useContractsCtx } from "../context/hooks";
import { AddContract } from "./addContract";
import { EditContract } from "./editContract";

import { ICONS } from "@/shared/constants/icons";

export const Actions = () => {
  const {
    states: { isLoading, selectedContract, contract },
    actions: { setSelectedContract, setContract },
    handlers: { getContractsList, getContractById },
  } = useContractsCtx();

  const [actions, setActions] = useState({
    add: false,
    edit: false,
  });
  const confirm = useConfirm();

  const handleRemove = async () => {
    if (!selectedContract) return;

    await confirm({
      description: "آیا از حذف این قرارداد مطمئنید؟",
    }).then(async () => {
      const res = await deleteContract(selectedContract.id);
      if (!res) return;

      const { message } = res;
      toast.success(message);
      getContractsList({});
      setSelectedContract(null);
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
            selectedContract && !isLoading && "text-sky-600"
          )}
        />
      ),
      onClick: () => {
        if (!selectedContract) return;

        setActions((prev) => ({ ...prev, edit: true }));
        getContractById(selectedContract.id);
      },
      disabled: !selectedContract || isLoading,
    },
    {
      label: "حذف",
      icon: (
        <ICONS.Remove
          className={cn(
            "size-5",
            selectedContract && !isLoading && "text-rose-600 "
          )}
        />
      ),
      onClick: handleRemove,
      disabled: !selectedContract || isLoading,
    },
    {
      label: "بازنشانی",
      icon: (
        <ICONS.Refresh
          className={cn("size-5", isLoading ? "animate-spin" : "text-sky-600 ")}
        />
      ),
      onClick: () => getContractsList({ reset: true }),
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
        <AddContract
          onClose={() =>
            setActions((prev) => ({
              ...prev,
              add: false,
            }))
          }
        />
      )}

      {actions.edit && contract && (
        <EditContract
          onClose={() => {
            setActions((prev) => ({
              ...prev,
              edit: false,
            }));
            setSelectedContract(null);
            setContract(null);
          }}
        />
      )}
    </div>
  );
};
