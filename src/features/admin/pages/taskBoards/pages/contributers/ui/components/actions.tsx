import { useState } from "react";
import toast from "@/shared/ui/toast";

import { deleteTaskBoardContributer } from "../../services";
import { cn } from "@/shared/lib";

import { ButtonUI } from "@/shared/ui/buttonUI";
import { TooltipUI } from "@/shared/ui/tooltipUI";
import { useConfirm } from "@/app/providers/confirm/useConfirm";

import { useTaskBoardContributersCtx } from "../context/hooks";
import { ModifyTaskBoardContributer } from "./modifyTaskBoardContributer";

import { ICONS } from "@/shared/constants/icons";

export const Actions = () => {
  const {
    states: { isLoading, selectedTaskBoardContributer, taskBoardId },
    actions: { setSelectedTaskBoardContributer },
    handlers: { getTaskBoardContributersList },
  } = useTaskBoardContributersCtx();

  const [actions, setActions] = useState({
    modify: false,
  });
  const confirm = useConfirm();

  const handleRemove = async () => {
    if (!selectedTaskBoardContributer) return;

    await confirm({
      description: "آیا از حذف این عضو از برد مطمئنید؟",
    }).then(async () => {
      const res = await deleteTaskBoardContributer({
        employeeId: selectedTaskBoardContributer.employeeId,
        taskBoardId: selectedTaskBoardContributer.taskBoardId,
      });
      if (!res) return;

      const { message } = res;
      toast.success(message);
      getTaskBoardContributersList({});
      setSelectedTaskBoardContributer(null);
    });
  };

  const actionButtons = [
    {
      label: "تغییر اعضا",
      icon: (
        <ICONS.UserCircle
          className={cn("size-5", !isLoading && "text-sky-600")}
        />
      ),
      onClick: () => setActions((prev) => ({ ...prev, modify: true })),
      disabled: isLoading,
    },

    {
      label: "حذف",
      icon: (
        <ICONS.Remove
          className={cn(
            "size-5",
            selectedTaskBoardContributer && !isLoading && "text-rose-600 "
          )}
        />
      ),
      onClick: handleRemove,
      disabled: !selectedTaskBoardContributer || isLoading,
    },
    {
      label: "بازنشانی",
      icon: (
        <ICONS.Refresh
          className={cn("size-5", isLoading ? "animate-spin" : "text-sky-600 ")}
        />
      ),
      onClick: () => getTaskBoardContributersList({ reset: true }),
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

      {actions.modify && (
        <ModifyTaskBoardContributer
          taskBoardId={taskBoardId}
          onClose={() =>
            setActions((prev) => ({
              ...prev,
              modify: false,
            }))
          }
        />
      )}
    </div>
  );
};
