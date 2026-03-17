import { useState } from "react";
import toast from "@/shared/ui/toast";

import { deleteGroup } from "../../services";
import { cn } from "@/shared/lib";

import { ButtonUI } from "@/shared/ui/buttonUI";
import { TooltipUI } from "@/shared/ui/tooltipUI";
import { useConfirm } from "@/app/providers/confirm/useConfirm";

import { useGroupsCtx } from "../context/hooks";
import { AddGroup } from "./addGroup";
import { EditGroup } from "./editGroup";

import { ICONS } from "@/shared/constants/icons";

export const Actions = () => {
  const {
    states: { isLoading, selectedGroup, group },
    actions: { setSelectedGroup, setGroup },
    handlers: { getGroupsList, getGroupById },
  } = useGroupsCtx();

  const [actions, setActions] = useState({
    add: false,
    edit: false,
  });
  const confirm = useConfirm();

  const handleRemove = async () => {
    if (!selectedGroup) return;

    await confirm({
      description: "آیا از حذف این گروه مطمئنید؟",
    }).then(async () => {
      const res = await deleteGroup(selectedGroup.id);
      if (!res) return;

      const { message } = res;
      toast.success(message);
      getGroupsList({});
      setSelectedGroup(null);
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
            selectedGroup && !isLoading && "text-sky-600"
          )}
        />
      ),
      onClick: () => {
        if (!selectedGroup) return;

        setActions((prev) => ({ ...prev, edit: true }));
        getGroupById(selectedGroup.id);
      },
      disabled: !selectedGroup || isLoading,
    },
    {
      label: "حذف",
      icon: (
        <ICONS.Remove
          className={cn(
            "size-5",
            selectedGroup && !isLoading && "text-rose-600 "
          )}
        />
      ),
      onClick: handleRemove,
      disabled: !selectedGroup || isLoading,
    },
    {
      label: "بازنشانی",
      icon: (
        <ICONS.Refresh
          className={cn("size-5", isLoading ? "animate-spin" : "text-sky-600 ")}
        />
      ),
      onClick: () => getGroupsList({ reset: true }),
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
        <AddGroup
          onClose={() =>
            setActions((prev) => ({
              ...prev,
              add: false,
            }))
          }
        />
      )}

      {actions.edit && group && (
        <EditGroup
          onClose={() => {
            setActions((prev) => ({
              ...prev,
              edit: false,
            }));
            setSelectedGroup(null);
            setGroup(null);
          }}
        />
      )}
    </div>
  );
};
