import { cn } from "@/shared/lib";
import { ButtonUI } from "@/shared/ui/buttonUI";
import { TooltipUI } from "@/shared/ui/tooltipUI";
import { ICONS } from "@/shared/constants/icons";
import { useCustomerSystemAccessCtx } from "../context/hooks";
import AddCustomerSystemAccess from "./addCustomerSystemAccess";
import EditCustomerSystemAccess from "./editCustomerSystemAccess";
// import EditCustomerSystemAccess from "./editCustomerSystemAccess";
// import DeleteCustomerSystemAccess from "./deleteCustomerSystemAccess";

export const Actions = () => {
    const {
        states: { isLoading, actions, customerId },
        actions: { setActions },
        handlers: { getCustomerSystemAccess }
    } = useCustomerSystemAccessCtx();

    const handleReset = () => {
        getCustomerSystemAccess({ reset: true });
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
        // {
        //     label: "ویرایش",
        //     icon: (
        //         <ICONS.Edit className={cn("size-5", !isLoading && "text-green-600")} />
        //     ),
        //     onClick: () => setActions((prev) => ({ ...prev, edit: true })),
        //     disabled: isLoading || !selectedCustomerSystemAcess,
        // },
        // {
        //     label: "حذف",
        //     icon: (
        //         <ICONS.Remove className={cn("size-5", !isLoading && "text-red-600")} />
        //     ),
        //     onClick: () => setActions((prev) => ({ ...prev, delete: true })),
        //     disabled: isLoading || !selectedCustomerSystemAcess,
        // },
        {
            label: "بازنشانی",
            icon: (
                <ICONS.Refresh className={cn("size-5 text-sky-600")} />
            ),
            onClick: handleReset,
            disabled: isLoading,
        },
    ];

    return (
        <div className="flex items-center gap-2">
            {actionButtons.map((action) => (
                <TooltipUI key={action.label} title={action.label} placement="bottom">
                    <ButtonUI
                        disabled={action.disabled}
                        onClick={action.onClick}
                        className="!min-w-fit !p-1.5 !bg-transparent disabled:!bg-gray-300/50 opacity-60 hover:opacity-100 !border !border-gray-300 !shadow-sm"
                    >
                        {action.icon}
                    </ButtonUI>
                </TooltipUI>
            ))}
            {actions.add && customerId && (
                <AddCustomerSystemAccess
                    customerId={customerId}
                    onClose={() => setActions((prev) => ({
                        ...prev,
                        add: false,
                    }))}
                />
            )}
            {actions.edit && customerId && (
                <EditCustomerSystemAccess
                    customerId={customerId}
                    onClose={() => setActions((prev) => ({
                        ...prev,
                        edit: false,
                    }))} />
            )}
            {/* {actions.delete && customerId && (
                <DeleteCustomerSystemAccess
                    onClose={() => setActions((prev) => ({
                        ...prev,
                        delete: false,
                    }))} />
            )} */}
        </div>
    );
};