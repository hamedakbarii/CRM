import { DialogUI } from "@/shared/ui/dialogUI";
import { useCustomerSystemAccessCtx } from "../context/hooks";
import { FormField } from "@/shared/ui/formField";
import { TextFieldUI } from "@/shared/ui/textFieldUI";
import { AutocompleteUI } from "@/shared/ui/autoCompleteUI";
import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import { z } from "zod";
import toast from "@/shared/ui/toast";
import { SubmitButtons } from "@/shared/ui/submitButtons";
import { useAbortableCall } from "@/shared/hooks/useAbortableCall";
import { AddCustomerSystemAccessSchema } from "../schema";
import { SystemAccessPriority, SystemAccessType, getPriorityLabel, getTypeLabel } from "../enum";
import { createCustomerSystemAccess } from "../service";

type IForm = z.infer<typeof AddCustomerSystemAccessSchema>;

// ============================================
// Options for Selects
// ============================================
const priorityOptions = Object.entries(SystemAccessPriority)
    .filter(([, v]) => typeof v === "number")
    .map(([, v]) => ({
        label: getPriorityLabel(v as SystemAccessPriority),
        value: v as SystemAccessPriority,
    }));

const typeOptions = Object.entries(SystemAccessType)
    .filter(([, v]) => typeof v === "number")
    .map(([, v]) => ({
        label: getTypeLabel(v as SystemAccessType),
        value: v as SystemAccessType,
    }));

interface AddCustomerSystemAccessProps {
    customerId: number | undefined;
    onClose: () => void;
    revalidateFn?: () => void;
}

export default function AddCustomerSystemAccess({
    customerId,
    onClose,
    revalidateFn,
}: AddCustomerSystemAccessProps) {
    const {
        states: { isLoading, actions },
        handlers: { getCustomerSystemAccess }
    } = useCustomerSystemAccessCtx();

    const {
        control,
        formState: { errors },
        handleSubmit,
        reset,
    } = useForm<IForm>({
        defaultValues: {
            id: undefined,
            customerId: customerId,
            username: "",
            password: "",
            priority: SystemAccessPriority.Medium,
            type: SystemAccessType.Unknown,
            createdAt: '',
        },
        resolver: zodResolver(AddCustomerSystemAccessSchema),
    });

    const { onSubmit: submitForm } = useAbortableCall(
        async (values: IForm, { signal }) => {
            const { message } = await createCustomerSystemAccess(
                {
                    id: values.id,
                    customerId: values.customerId,
                    username: values.username,
                    password: values.password,
                    priority: values.priority,
                    type: values.type,
                    createdAt: values.createdAt
                },
                { signal }
            );

            return message;
        },
        (message) => {
            if (message) toast.success(message);
            if (revalidateFn) revalidateFn();
            handleClose();
            getCustomerSystemAccess({ reset: true });
        },
        (error) => console.error("ERROR_IN_ADDING_CUSTOMER_SYSTEM_ACCESS", error)
    );

    const handleClose = () => {
        reset();
        onClose();
    };

    const handleFormSubmit = (data: IForm) => {
        submitForm(data);
    };


    return (
        <DialogUI
            open={actions.add}
            title="افزودن دسترسی سیستم مشتری"
            onClose={handleClose}
            contentClassName=""
            maxWidth="sm"
        >
            <form
                onSubmit={handleSubmit(handleFormSubmit)}
                className="grid grid-cols-1 sm:grid-cols-2 gap-3"
            >
                {/* Username */}
                <div className="col-span-2 sm:col-span-1">
                    <FormField
                        control={control}
                        name="username"
                        errors={errors}
                        renderField={(field) => (
                            <TextFieldUI
                                {...field}
                                disabled={isLoading}
                                label="نام کاربری"
                                required
                                fullWidth
                            />
                        )}
                    />
                </div>

                {/* Password */}
                <div className="col-span-2 sm:col-span-1">
                    <FormField
                        control={control}
                        name="password"
                        errors={errors}
                        renderField={(field) => (
                            <TextFieldUI
                                {...field}
                                disabled={isLoading}
                                label="رمز عبور"
                                required
                                fullWidth
                                type="password"
                            />
                        )}
                    />
                </div>

                {/* Priority */}
                <div className="col-span-2 sm:col-span-1">
                    <FormField
                        control={control}
                        name="priority"
                        errors={errors}
                        renderField={(field) => (
                            <AutocompleteUI
                                {...field}
                                disabled={isLoading}
                                label="اولویت"
                                selectOption={priorityOptions}
                                value={
                                    priorityOptions.find((o) => o.value === field.value) ||
                                    null
                                }
                                onChange={(o) => field.onChange(o ? o.value : null)}
                                required
                            />
                        )}
                    />
                </div>

                {/* Type */}
                <div className="col-span-2 sm:col-span-1">
                    <FormField
                        control={control}
                        name="type"
                        errors={errors}
                        renderField={(field) => (
                            <AutocompleteUI
                                {...field}
                                disabled={isLoading}
                                label="نوع سیستم"
                                selectOption={typeOptions}
                                value={
                                    typeOptions.find((o) => o.value === field.value) || null
                                }
                                onChange={(o) => field.onChange(o ? o.value : null)}
                                required
                            />
                        )}
                    />
                </div>


                {/* Submit Buttons */}
                <div className="col-span-2">
                    <SubmitButtons
                        loading={isLoading}
                        disabled={isLoading}
                        cancelLabel="لغو"
                        onCancel={handleClose}
                    />
                </div>
            </form>
        </DialogUI>
    );
}