import { useState } from "react";
import { List, ListItemButton, ListItemText, Popover } from "@mui/material";

import { deleteTask } from "../../services";
import { cn } from "@/shared/lib";

import toast from "@/shared/ui/toast";
import { useAdminLayoutCtx } from "@/features/admin/layout/context/hooks";
import { ButtonUI } from "@/shared/ui/buttonUI";
import { TooltipUI } from "@/shared/ui/tooltipUI";
import { useConfirm } from "@/app/providers/confirm/useConfirm";

import { useTasksCtx } from "../context/hooks";

import { ICONS } from "@/shared/constants/icons";
import {
  AdminRoutes,
  AdminRoutesLabel,
} from "@/app/routes/privateRoutes/admin/types";
import {
  TaskTypes,
  TaskTypesLabel,
  TaskTypesIcons,
} from "@/shared/constants/enums/taskType";

const taskTypesOptions = Object.entries(TaskTypes)
  .filter(([, v]) => typeof v === "number")
  .map(([, v]) => ({
    label: TaskTypesLabel[v as TaskTypes],
    value: v as TaskTypes,
    icon: TaskTypesIcons[v as TaskTypes],
  }));

export const Actions = () => {
  const {
    handlers: { onNavigate },
  } = useAdminLayoutCtx();
  const {
    states: { isLoading, selectedTask },
    actions: { setSelectedTask },
    handlers: { getTasksList },
  } = useTasksCtx();
  const confirm = useConfirm();

  const [anchorEl, setAnchorEl] = useState<HTMLButtonElement | null>(null);

  const open = !!anchorEl;

  const handleAdd = (event: React.MouseEvent<HTMLButtonElement>) => {
    setAnchorEl(event.currentTarget);
  };

  const handleCloseAdd = () => {
    setAnchorEl(null);
  };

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
      label: "ویرایش",
      icon: (
        <ICONS.Edit
          className={cn("size-5", selectedTask && !isLoading && "text-sky-600")}
        />
      ),
      onClick: () => {
        if (!selectedTask) return;

        const path = `${AdminRoutes.Tasks}/${selectedTask.id}`;
        onNavigate({
          title: `${AdminRoutesLabel[AdminRoutes.EditTask]} ${
            selectedTask.title
          }`,
          path,
        });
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
      <ButtonUI
        disabled={isLoading}
        color="success"
        className="!min-w-fit !p-1.5 !bg-transparent disabled:!bg-gray-300/50 opacity-60 hover:opacity-100 !border !border-gray-300 !shadow-sm"
        onClick={handleAdd}
      >
        <ICONS.Add className={cn("size-5", !isLoading && "text-green-600")} />
      </ButtonUI>
      <Popover
        open={open}
        anchorEl={anchorEl}
        onClose={handleCloseAdd}
        anchorOrigin={{
          vertical: "bottom",
          horizontal: "left",
        }}
      >
        <List className="">
          {taskTypesOptions.map((o) => (
            <ListItemButton
              key={o.value}
              onClick={() => {
                const path = `${AdminRoutes.NewTask}?types=${o.value}`;
                handleCloseAdd();
                onNavigate({
                  title: `${AdminRoutesLabel[AdminRoutes.NewTask]} (${
                    TaskTypesLabel[o.value]
                  })`,
                  path,
                });
              }}
            >
              <ListItemText
                primary={
                  <div className="flex gap-3">
                    <span>{o.icon}</span>
                    <span>{o.label}</span>
                  </div>
                }
              />
            </ListItemButton>
          ))}
        </List>
      </Popover>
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
    </div>
  );
};
