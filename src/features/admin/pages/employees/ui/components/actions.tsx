import { useState } from "react";
import toast from "@/common/ui/toast";

import { deleteEmployee } from "../../services";
import { cn } from "@/lib";

import { ButtonUI } from "@/common/ui/buttonUI";
import { TooltipUI } from "@/common/ui/tooltipUI";
import { useConfirm } from "@/common/providers/confirm/useConfirm";

import { ICONS } from "@/constants/icons";
import { useEmployeesCtx } from "../context/hooks";

export const Actions = () => {
  const {
    states: { isLoading, selectedEmployee },
    actions: { setSelectedEmployee },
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
      description: "آیا از حذف این تعرفه مطمئنید؟",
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
        <TooltipUI title={a.label} placement="bottom">
          <ButtonUI
            key={a.label}
            disabled={a.disabled}
            onClick={a.onClick}
            className="!min-w-fit !p-1.5 !bg-transparent disabled:!bg-gray-300/50 opacity-60 hover:opacity-100 !border !border-gray-300 !shadow-sm"
          >
            {a.icon}
          </ButtonUI>
        </TooltipUI>
      ))}

      {actions.add && (
        <div></div>
        // <AddTariff
        //   onClose={() => {
        //     setActions((prev) => ({
        //       ...prev,
        //       add: false,
        //     }));
        //     setselectedEmployee(null);
        //   }}
        // />
      )}

      {/* {actions.edit && tariff && (
        <EditTariff
          onClose={() => {
            setActions((prev) => ({
              ...prev,
              edit: false,
            }));
            setselectedEmployee(null);
            setTariff(null);
          }}
        />
      )}  */}
    </div>
  );
};
