import { DialogUI } from "@/shared/ui/dialogUI";
import { useCustomerSystemAccessCtx } from "../context/hooks";
import { SubmitButtons } from "@/shared/ui/submitButtons";
import { useAbortableCall } from "@/shared/hooks/useAbortableCall";
import toast from "@/shared/ui/toast";

interface DeleteCustomerSystemAccessProps {
    onClose: () => void;
    revalidateFn?: () => void;
}

export default function DeleteCustomerSystemAccess({
    onClose,
    revalidateFn,
}: DeleteCustomerSystemAccessProps) {
    const {
        states: {
            isLoading,
            actions,
            selectedCustomerSystemAcess
        },
        actions: { setActions, setSelectedCustomerSystemAcess },
        handlers: { getCustomerSystemAccess, deleteCustomerSystemAccess },
    } = useCustomerSystemAccessCtx();

    // 📌 حذف
    const { onSubmit: submitDelete } = useAbortableCall(
        async (id: number) => {
            const { message } = await deleteCustomerSystemAccess(id);
            return message;
        },
        (message) => {
            if (message) toast.success(message);
            if (revalidateFn) revalidateFn();
            handleClose();
            getCustomerSystemAccess({ reset: true });
        },
        (error) => console.error("ERROR_IN_DELETING_CUSTOMER_SYSTEM_ACCESS", error)
    );

    const handleClose = () => {
        setSelectedCustomerSystemAcess(null);
        setActions((prev) => ({ ...prev, delete: false }));
        onClose();
    };

    const handleDelete = () => {
        if (selectedCustomerSystemAcess?.id) {
            submitDelete(selectedCustomerSystemAcess.id);
        }
    };

    return (
        <DialogUI
            open={actions.delete}
            title="حذف دسترسی سیستم مشتری"
            onClose={handleClose}
            maxWidth="sm"
        >
            <form>
                <div className="p-1">
                    <div className="my-5">
                        آیا از حذف دسترسی سیستم مشتری اطمینان دارید؟
                    </div>
                    {/* Submit Buttons */}
                    <div className="col-span-2">
                        <SubmitButtons
                            loading={isLoading}
                            disabled={isLoading}
                            cancelLabel="لغو"
                            submitLabel="حذف"
                            onCancel={handleClose}
                            onSubmit={handleDelete}
                        />
                    </div>
                </div>
            </form>
        </DialogUI>
    );
}