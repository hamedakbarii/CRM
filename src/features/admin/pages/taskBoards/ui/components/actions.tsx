import { useState } from "react";
import { useNavigate } from "react-router-dom";

import { deleteTaskBoard } from "../../services";
import { cn } from "@/shared/lib";

import toast from "@/shared/ui/toast";
import { ButtonUI } from "@/shared/ui/buttonUI";
import { TooltipUI } from "@/shared/ui/tooltipUI";
import { useConfirm } from "@/app/providers/confirm/useConfirm";
import { useAdminLayoutCtx } from "@/features/admin/layout/context/hooks";

import { useTaskBoardsCtx } from "../context/hooks";
import { AddTaskBoard } from "./addTaskBoard";
import { EditTaskBoard } from "./editTaskBoard";

import { ICONS } from "@/shared/constants/icons";
import {
  AdminRoutes,
  AdminRoutesLabel,
} from "@/app/routes/privateRoutes/admin/types";

export const Actions = () => {
  const {
    states: { tabItems },
    actions: { setTabItems },
  } = useAdminLayoutCtx();
  const {
    states: { isLoading, selectedTaskBoard, taskBoard },
    actions: { setSelectedTaskBoard, setTaskBoard },
    handlers: { getTaskBoardsList, getTaskBoardById },
  } = useTaskBoardsCtx();
  const navigate = useNavigate();

  const [actions, setActions] = useState({
    add: false,
    edit: false,
  });
  const confirm = useConfirm();

  const handleRemove = async () => {
    if (!selectedTaskBoard) return;

    await confirm({
      description: "آیا از حذف این محصول مطمئنید؟",
    }).then(async () => {
      const res = await deleteTaskBoard(selectedTaskBoard.id);
      if (!res) return;

      const { message } = res;
      toast.success(message);
      getTaskBoardsList({});
      setSelectedTaskBoard(null);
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
            selectedTaskBoard && !isLoading && "text-sky-600"
          )}
        />
      ),
      onClick: () => {
        if (!selectedTaskBoard) return;

        setActions((prev) => ({ ...prev, edit: true }));
        getTaskBoardById(selectedTaskBoard.id);
      },
      disabled: !selectedTaskBoard || isLoading,
    },
    {
      label: "حذف",
      icon: (
        <ICONS.Remove
          className={cn(
            "size-5",
            selectedTaskBoard && !isLoading && "text-rose-600 "
          )}
        />
      ),
      onClick: handleRemove,
      disabled: !selectedTaskBoard || isLoading,
    },
    {
      label: "مدیریت اعضا",
      icon: (
        <ICONS.Users
          className={cn(
            "size-5",
            selectedTaskBoard && !isLoading && "text-sky-600"
          )}
        />
      ),
      onClick: () => {
        if (!selectedTaskBoard) return;

        const path = `${AdminRoutes.TaskBoards}/${selectedTaskBoard.id}/contributers`;
        const exist = tabItems.find((tab) => tab.path === path);
        if (!exist) {
          setTabItems((prev) => [
            ...prev,
            {
              title: `${AdminRoutesLabel[AdminRoutes.TaskBoardContributers]} ${
                selectedTaskBoard.name
              }`,
              path,
            },
          ]);
        }

        navigate(path);
      },
      disabled: !selectedTaskBoard || isLoading,
    },
    {
      label: "بازنشانی",
      icon: (
        <ICONS.Refresh
          className={cn("size-5", isLoading ? "animate-spin" : "text-sky-600 ")}
        />
      ),
      onClick: () => getTaskBoardsList({ reset: true }),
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
        <AddTaskBoard
          onClose={() =>
            setActions((prev) => ({
              ...prev,
              add: false,
            }))
          }
        />
      )}

      {actions.edit && taskBoard && (
        <EditTaskBoard
          onClose={() => {
            setActions((prev) => ({
              ...prev,
              edit: false,
            }));
            setSelectedTaskBoard(null);
            setTaskBoard(null);
          }}
        />
      )}
    </div>
  );
};
