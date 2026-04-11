import { useEffect } from "react";
import { z } from "zod";
import { zodResolver } from "@hookform/resolvers/zod";
import { useForm, FormProvider } from "react-hook-form";
import { DialogUI } from "@/shared/ui/dialogUI";
import { TextFieldUI } from "@/shared/ui/textFieldUI";
import { AutocompleteUI } from "@/shared/ui/autoCompleteUI";
import { FormField } from "@/shared/ui/formField";
import { SubmitButtons } from "@/shared/ui/submitButtons";
import { useCustomerSystemAccessCtx } from "../context/hooks";
import { useAbortableCall } from "@/shared/hooks/useAbortableCall";
import toast from "@/shared/ui/toast";
import {
    getPriorityLabel,
    getTypeLabel,
    SystemAccessPriority,
    SystemAccessType,
} from "../enum";
import { AddCustomerSystemAccessSchema } from "../schema";
import { getCustomerSystemAccessById, editCustomerSystemAccess } from "../service";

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

interface EditCustomerSystemAccessProps {
    customerId: number | undefined;
    onClose: () => void;
    revalidateFn?: () => void;
}

export default function EditCustomerSystemAccess({
    customerId,
    onClose,
    revalidateFn,
}: EditCustomerSystemAccessProps) {

    console.log('--customerId:', customerId);

    const {
        states: {
            isLoading,
            actions,
            selectedCustomerSystemAcess
        },
        actions: { setActions, setSelectedCustomerSystemAcess },
        handlers: { getCustomerSystemAccess },
    } = useCustomerSystemAccessCtx();

    const methods = useForm<IForm>({
        defaultValues: {
            id: undefined,
            customerId: customerId ?? 0,
            username: "",
            password: "",
            priority: SystemAccessPriority.Medium,
            type: SystemAccessType.Unknown,
            createdAt: "",
        },
        resolver: zodResolver(AddCustomerSystemAccessSchema),
    });

    const {
        control,
        formState: { errors },
        reset,
        setValue,
    } = methods;

    const { onSubmit: fetchById } = useAbortableCall(
        async (id: number) => {
            const response = await getCustomerSystemAccessById(id);
            console.log('response==>', response);
            return response?.data;
        },
        (data) => {
            if (data) {
                setValue("id", data.id);
                setValue("customerId", customerId!);
                setValue("username", data.username);
                setValue("password", data.password);
                setValue("priority", data.priority);
                setValue("type", data.type);
                setValue("createdAt", '');
            }
        },
        (error) => console.error("ERROR_IN_GETTING_CUSTOMER_SYSTEM_ACCESS_BY_ID", error)
    );

    const { isPending, onSubmit } = useAbortableCall(
        async (values: IForm, { signal }) => {
            console.log('here');
            const { message } = await editCustomerSystemAccess(
                values.id!,
                {
                    id: values.id!,
                    customerId: customerId!,
                    username: values.username,
                    password: values.password,
                    priority: values.priority,
                    type: values.type,
                    createdAt: values.createdAt,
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
        (error) => console.error("ERROR_IN_EDITING_CUSTOMER_SYSTEM_ACCESS", error)
    );

    useEffect(() => {
        if (actions.edit && selectedCustomerSystemAcess?.id) {
            fetchById(selectedCustomerSystemAcess.id);
        }
    }, [actions.edit, selectedCustomerSystemAcess]);

    const handleClose = () => {
        reset();
        setSelectedCustomerSystemAcess(null);
        setActions((prev) => ({ ...prev, edit: false }));
        onClose();
    };

    return (
        <DialogUI
            open={actions.edit}
            title="ویرایش دسترسی سیستم مشتری"
            onClose={handleClose}
            maxWidth="sm"
        >
            <FormProvider {...methods}>
                <form
                    onSubmit={methods.handleSubmit(onSubmit)}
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
                            loading={isPending}
                            disabled={isPending}
                            cancelLabel="لغو"
                            onCancel={handleClose}
                            onSubmit={() => {
                                const values = methods.getValues();
                                console.log("Submit values:", values);
                                onSubmit(values);
                            }}
                        />
                    </div>
                </form>
            </FormProvider>
        </DialogUI>
    );
}