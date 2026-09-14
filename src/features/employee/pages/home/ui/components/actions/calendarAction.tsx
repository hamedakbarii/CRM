import { cn } from "@/shared/lib";

import { ButtonUI } from "@/shared/ui/buttonUI";
import { TooltipUI } from "@/shared/ui/tooltipUI";

import { ICONS } from "@/shared/constants/icons";
import { useCustomerActivitiesCtx } from "@/shared/modules/customerActivities/ui/context/hooks";
import { AddCustomerActivity } from "@/shared/modules/customers/pages/details/components/customerActivitiesCustom/ui/components/addCustomerActivity";

export const CalendarActions = () => {
  const {
    states: { isLoading, actions, customerId, employee, type },
    actions: { setActions },
    handlers: { getCustomerActivitiesList },
  } = useCustomerActivitiesCtx();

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
      label: "بازنشانی",
      icon: (
        <ICONS.Refresh
          className={cn("size-5", isLoading ? "animate-spin" : "text-sky-600 ")}
        />
      ),
      onClick: () => getCustomerActivitiesList({ reset: true }),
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
        <AddCustomerActivity
          employee={employee}
          customerId={customerId}
          type={type}
          revalidateFn={() => getCustomerActivitiesList({})}
          onClose={() =>
            setActions((prev) => ({
              ...prev,
              add: false,
            }))
          }
        />
      )}
    </div>
  );
};
