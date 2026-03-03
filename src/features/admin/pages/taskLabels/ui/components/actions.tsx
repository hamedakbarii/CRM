import { useState } from "react";

import { deleteTaskLabel } from "../../services";
import { cn } from "@/shared/lib";

import toast from "@/shared/ui/toast";
import { ButtonUI } from "@/shared/ui/buttonUI";
import { TooltipUI } from "@/shared/ui/tooltipUI";
import { useConfirm } from "@/app/providers/confirm/useConfirm";

import { useTaskLabelsCtx } from "../context/hooks";
import { AddTaskLabel } from "./addTaskLabel";
import { EditTaskLabel } from "./editTaskBoard";

import { ICONS } from "@/shared/constants/icons";

export const Actions = () => {
  const {
    states: { isLoading, selectedTaskLabel, taskLabel },
    actions: { setSelectedTaskLabel, setTaskLabel },
    handlers: { getTaskLabelsList, getTaskLabelById },
  } = useTaskLabelsCtx();

  const [actions, setActions] = useState({
    add: false,
    edit: false,
  });
  const confirm = useConfirm();

  const handleRemove = async () => {
    if (!selectedTaskLabel) return;

    await confirm({
      description: "آیا از حذف این برچسب مطمئنید؟",
    }).then(async () => {
      const res = await deleteTaskLabel(selectedTaskLabel.id);
      if (!res) return;

      const { message } = res;
      toast.success(message);
      getTaskLabelsList({});
      setSelectedTaskLabel(null);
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
            selectedTaskLabel && !isLoading && "text-sky-600"
          )}
        />
      ),
      onClick: () => {
        if (!selectedTaskLabel) return;

        setActions((prev) => ({ ...prev, edit: true }));
        getTaskLabelById(selectedTaskLabel.id);
      },
      disabled: !selectedTaskLabel || isLoading,
    },
    {
      label: "حذف",
      icon: (
        <ICONS.Remove
          className={cn(
            "size-5",
            selectedTaskLabel && !isLoading && "text-rose-600 "
          )}
        />
      ),
      onClick: handleRemove,
      disabled: !selectedTaskLabel || isLoading,
    },
    {
      label: "بازنشانی",
      icon: (
        <ICONS.Refresh
          className={cn("size-5", isLoading ? "animate-spin" : "text-sky-600 ")}
        />
      ),
      onClick: () => getTaskLabelsList({ reset: true }),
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
        <AddTaskLabel
          onClose={() =>
            setActions((prev) => ({
              ...prev,
              add: false,
            }))
          }
        />
      )}

      {actions.edit && taskLabel && (
        <EditTaskLabel
          onClose={() => {
            setActions((prev) => ({
              ...prev,
              edit: false,
            }));
            setSelectedTaskLabel(null);
            setTaskLabel(null);
          }}
        />
      )}
    </div>
  );
};
