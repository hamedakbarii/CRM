import { useState } from "react";
import toast from "@/shared/ui/toast";

import { deleteTask } from "../../services";
import { cn } from "@/shared/lib";

import { ButtonUI } from "@/shared/ui/buttonUI";
import { TooltipUI } from "@/shared/ui/tooltipUI";
import { useConfirm } from "@/app/providers/confirm/useConfirm";

import { useTasksCtx } from "../context/hooks";
import { AddTask } from "./addTask";

import { ICONS } from "@/shared/constants/icons";
import { EditTask } from "./editTask";

export const Actions = () => {
  const {
    states: { isLoading, selectedTask, task },
    actions: { setSelectedTask, setTask },
    handlers: { getTasksList, getTaskById },
  } = useTasksCtx();

  const [actions, setActions] = useState({
    add: false,
    edit: false,
  });
  const confirm = useConfirm();

  const handleRemove = async () => {
    if (!selectedTask) return;

    await confirm({
      description: "آیا از حذف این تسک مطمئنید؟",
    }).then(async () => {
      const res = await deleteTask(selectedTask.id);
      if (!res) return;

      const { message } = res;
      toast.success(message);
      getTasksList({});
      setSelectedTask(null);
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
          className={cn("size-5", selectedTask && !isLoading && "text-sky-600")}
        />
      ),
      onClick: () => {
        if (!selectedTask) return;

        setActions((prev) => ({ ...prev, edit: true }));
        getTaskById(selectedTask.id);
      },
      disabled: !selectedTask || isLoading,
    },
    {
      label: "حذف",
      icon: (
        <ICONS.Remove
          className={cn(
            "size-5",
            selectedTask && !isLoading && "text-rose-600 "
          )}
        />
      ),
      onClick: handleRemove,
      disabled: !selectedTask || isLoading,
    },
    {
      label: "بازنشانی",
      icon: (
        <ICONS.Refresh
          className={cn("size-5", isLoading ? "animate-spin" : "text-sky-600 ")}
        />
      ),
      onClick: () => getTasksList({ reset: true }),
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
        <AddTask
          onClose={() =>
            setActions((prev) => ({
              ...prev,
              add: false,
            }))
          }
        />
      )}

      {actions.edit && task && (
        <EditTask
          onClose={() => {
            setActions((prev) => ({
              ...prev,
              edit: false,
            }));
            setSelectedTask(null);
            setTask(null);
          }}
        />
      )}
    </div>
  );
};
