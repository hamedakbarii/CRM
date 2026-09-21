import { useState } from "react";
import toast from "@/shared/ui/toast";

import { deleteEmployee } from "../../services";
import { cn } from "@/shared/lib";

import { ButtonUI } from "@/shared/ui/buttonUI";
import { TooltipUI } from "@/shared/ui/tooltipUI";
import { useConfirm } from "@/app/providers/confirm/useConfirm";

import { useEmployeesCtx } from "../context/hooks";
import { AddEmployee } from "./addEmployee";
import { EditEmployee } from "./editEmployee";

import { ICONS } from "@/shared/constants/icons";

export const Actions = () => {
  const {
    states: { isLoading, selectedEmployee, employee },
    actions: { setSelectedEmployee, setEmployee },
    handlers: { getEmployeesList, getEmployeeById },
  } = useEmployeesCtx();

  const [actions, setActions] = useState({
    add: false,
    edit: false,
  });
  const confirm = useConfirm();

  const handleRemove = async () => {
    if (!selectedEmployee) return;

    await confirm({
      description: "آیا از حذف این کارمند مطمئنید؟",
    }).then(async () => {
      const res = await deleteEmployee(selectedEmployee.employeeId);
      if (!res) return;

      const { message } = res;
      toast.success(message);
      getEmployeesList({});
      setSelectedEmployee(null);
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
            selectedEmployee && !isLoading && "text-sky-600"
          )}
        />
      ),
      onClick: () => {
        if (!selectedEmployee) return;
        setActions((prev) => ({ ...prev, edit: true }));

        getEmployeeById(selectedEmployee.employeeId);
      },
      disabled: !selectedEmployee || isLoading,
    },
    {
      label: "حذف",
      icon: (
        <ICONS.Remove
          className={cn(
            "size-5",
            selectedEmployee && !isLoading && "text-rose-600 "
          )}
        />
      ),
      onClick: handleRemove,
      disabled: !selectedEmployee || isLoading,
    },
    {
      label: "بازنشانی",
      icon: (
        <ICONS.Refresh
          className={cn("size-5", isLoading ? "animate-spin" : "text-sky-600 ")}
        />
      ),
      onClick: () => getEmployeesList({ reset: true }),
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
        <AddEmployee
          onClose={() => {
            setActions((prev) => ({
              ...prev,
              add: false,
            }));
            setSelectedEmployee(null);
          }}
        />
      )}

      {actions.edit && employee && (
        <EditEmployee
          onClose={() => {
            setActions((prev) => ({
              ...prev,
              edit: false,
            }));
            setSelectedEmployee(null);
            setEmployee(null);
          }}
        />
      )}
    </div>
  );
};
