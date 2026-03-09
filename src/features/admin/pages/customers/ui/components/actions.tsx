import { deleteCustomer } from "../../services";
import { cn } from "@/shared/lib";
import { toPersianDigits } from "@/shared/lib/helper/dateTimeHelper";

import toast from "@/shared/ui/toast";
import { ButtonUI } from "@/shared/ui/buttonUI";
import { TooltipUI } from "@/shared/ui/tooltipUI";
import { useConfirm } from "@/app/providers/confirm/useConfirm";
import { useAdminLayoutCtx } from "@/features/admin/layout/context/hooks";

import { useCustomersCtx } from "../context/hooks";

import { ICONS } from "@/shared/constants/icons";
import {
  AdminRoutes,
  AdminRoutesLabel,
} from "@/app/routes/privateRoutes/admin/types";

export const Actions = () => {
  const {
    states: { tabItems },
    handlers: { onNavigate },
  } = useAdminLayoutCtx();
  const {
    states: { isLoading, selectedCustomer },
    actions: { setSelectedCustomer },
    handlers: { getCustomersList },
  } = useCustomersCtx();

  const confirm = useConfirm();

  const handleRemove = async () => {
    if (!selectedCustomer) return;

    await confirm({
      description: "آیا از حذف این مشتری مطمئنید؟",
    }).then(async () => {
      const res = await deleteCustomer(selectedCustomer.userId);
      if (!res) return;

      const { message } = res;
      toast.success(message);
      getCustomersList({});
      setSelectedCustomer(null);
    });
  };

  const actionButtons = [
    {
      label: "افزودن",
      icon: (
        <ICONS.Add className={cn("size-5", !isLoading && "text-green-600")} />
      ),
      onClick: () => {
        // TODO: Write more advanced algorithm
        const newTabsLength =
          tabItems.filter((t) =>
            t.path.startsWith(`${AdminRoutes.NewCustomer}?n=`)
          ).length + 1;

        const path = `${AdminRoutes.NewCustomer}?n=${newTabsLength}`;
        const exist = tabItems.find((t) => t.path === path);
        if (!exist) {
          onNavigate({
            title: `${
              AdminRoutesLabel[AdminRoutes.NewCustomer]
            } (${toPersianDigits(newTabsLength)})`,
            path,
          });
        }
      },
      disabled: isLoading,
    },
    {
      label: "ویرایش",
      icon: (
        <ICONS.Edit
          className={cn(
            "size-5",
            selectedCustomer && !isLoading && "text-sky-600"
          )}
        />
      ),
      onClick: () => {
        if (!selectedCustomer) return;

        const path = `${AdminRoutes.Customers}/${selectedCustomer.customerId}`;
        const exist = tabItems.find((t) => t.path === path);
        if (!exist) {
          onNavigate({
            title: `${AdminRoutesLabel[AdminRoutes.EditCustomer]} ${
              selectedCustomer.name
            }`,
            path,
          });
        }
      },
      disabled: !selectedCustomer || isLoading,
    },
    {
      label: "حذف",
      icon: (
        <ICONS.Remove
          className={cn(
            "size-5",
            selectedCustomer && !isLoading && "text-rose-600 "
          )}
        />
      ),
      onClick: handleRemove,
      disabled: !selectedCustomer || isLoading,
    },
    {
      label: "بازنشانی",
      icon: (
        <ICONS.Refresh
          className={cn("size-5", isLoading ? "animate-spin" : "text-sky-600 ")}
        />
      ),
      onClick: () => getCustomersList({ reset: true }),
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
    </div>
  );
};
