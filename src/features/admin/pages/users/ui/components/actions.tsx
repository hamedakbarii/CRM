import { useState } from "react";
import toast from "@/shared/ui/toast";

import { deleteUser } from "../../services";
import { cn } from "@/shared/lib";

import { ButtonUI } from "@/shared/ui/buttonUI";
import { TooltipUI } from "@/shared/ui/tooltipUI";
import { useConfirm } from "@/app/providers/confirm/useConfirm";

import { useUsersCtx } from "../context/hooks";
import { AddUser } from "./addUser";
import { EditUser } from "./editUser";
import { RoleManagement } from "./roleManagement";

import { ICONS } from "@/shared/constants/icons";

export const Actions = () => {
  const {
    states: { isLoading, selectedUser, user },
    actions: { setSelectedUser, setUser },
    handlers: { getUsersList, getUserById },
  } = useUsersCtx();

  const [actions, setActions] = useState({
    add: false,
    edit: false,
    roleManagement: false,
  });
  const confirm = useConfirm();

  const handleRemove = async () => {
    if (!selectedUser) return;

    await confirm({
      description: "آیا از حذف این کاربر مطمئنید؟",
    }).then(async () => {
      const res = await deleteUser(selectedUser.userId);
      if (!res) return;

      const { message } = res;
      toast.success(message);
      getUsersList({});
      setSelectedUser(null);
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
          className={cn("size-5", selectedUser && !isLoading && "text-sky-600")}
        />
      ),
      onClick: () => {
        if (!selectedUser) return;

        setActions((prev) => ({ ...prev, edit: true }));
        getUserById(selectedUser.userId);
      },
      disabled: !selectedUser || isLoading,
    },
    {
      label: "حذف",
      icon: (
        <ICONS.Remove
          className={cn(
            "size-5",
            selectedUser && !isLoading && "text-rose-600 "
          )}
        />
      ),
      onClick: handleRemove,
      disabled: !selectedUser || isLoading,
    },
    {
      label: "مدیریت نقش",
      icon: (
        <ICONS.RoleManagement
          className={cn("size-5", !isLoading && "text-sky-600")}
        />
      ),
      onClick: () => {
        setActions((prev) => ({
          ...prev,
          roleManagement: true,
        }));
      },
      disabled: isLoading,
    },
    {
      label: "بازنشانی",
      icon: (
        <ICONS.Refresh
          className={cn("size-5", isLoading ? "animate-spin" : "text-sky-600 ")}
        />
      ),
      onClick: () => getUsersList({ reset: true }),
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
        <AddUser
          onClose={() =>
            setActions((prev) => ({
              ...prev,
              add: false,
            }))
          }
        />
      )}

      {actions.edit && user && (
        <EditUser
          onClose={() => {
            setActions((prev) => ({
              ...prev,
              edit: false,
            }));
            setSelectedUser(null);
            setUser(null);
          }}
        />
      )}

      {actions.roleManagement && (
        <RoleManagement
          onClose={() => {
            setActions((prev) => ({
              ...prev,
              roleManagement: false,
            }));
          }}
        />
      )}
    </div>
  );
};
