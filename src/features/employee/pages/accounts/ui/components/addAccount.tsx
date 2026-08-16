import { useAbortableCall } from "@/shared/hooks/useAbortableCall";
import { DialogUI } from "@/shared/ui/dialogUI";
import { SubmitButtons } from "@/shared/ui/submitButtons";
import { createAccount } from "../../services";
import toast from "react-hot-toast";
import { useForm } from "react-hook-form";
import { FormField } from "@/shared/ui/formField";
import { TextFieldUI } from "@/shared/ui/textFieldUI";
import { TextAreaUI } from "@/shared/ui/textAreaUI";
import { useAccountCtx } from "../context/hooks";

export default function AddAccount({ onClose }: { onClose: () => void }) {
  const {
    handlers: { getAllAccountsAsync },
  } = useAccountCtx();

  const { isPending, onSubmit } = useAbortableCall(
    async (values: any, { signal }) => {
      const { data } = await createAccount(
        {
          title: values.title,
          phoneNumber: values.phoneNumber,
          cellPhoneNumber: values.cellPhoneNumber,
          economicCode: values.economicCode,
          description: values.description,
        },
        {
          signal,
        },
      );

      return data;
    },
    (data) => {
      if (data && typeof data === "string") toast.success(data);
      else if (data && (data as any)) toast.success(data as any);
      getAllAccountsAsync();
      onClose();
    },
    (error) => console.error("ERROR_IN_ADDING_CUSTOMER_FORM", error),
  );

  const {
    control,
    formState: { errors },
    handleSubmit,
  } = useForm<any>({
    defaultValues: {
      title: "",
      phoneNumber: "",
      cellPhoneNumber: "",
      economicCode: "",
      description: "",
    },
    // resolver: zodResolver(AddSalesOpportunitySchema),
  });

  return (
    <DialogUI open title="افزودن حساب" onClose={onClose}>
      <form onSubmit={handleSubmit(onSubmit)}>
        <div className="grid gap-2">
          {/* title */}
          <div className="!space-y-1">
            <FormField
              control={control}
              name="title"
              errors={errors}
              renderField={(field) => (
                <TextFieldUI
                  {...field}
                  disabled={isPending}
                  label="عنوان"
                  required
                />
              )}
            />
          </div>

          {/* phoneNumber */}
          <div className="!space-y-1">
            <FormField
              control={control}
              name="phoneNumber"
              errors={errors}
              renderField={(field) => (
                <TextFieldUI
                  {...field}
                  disabled={isPending}
                  label="تلفن"
                  required
                />
              )}
            />
          </div>

          {/* cellPhoneNumber */}
          <div className="!space-y-1">
            <FormField
              control={control}
              name="cellPhoneNumber"
              errors={errors}
              renderField={(field) => (
                <TextFieldUI
                  {...field}
                  disabled={isPending}
                  label="تلفن همراه"
                  required
                />
              )}
            />
          </div>

          {/* economicCode */}
          <div className="!space-y-1">
            <FormField
              control={control}
              name="economicCode"
              errors={errors}
              renderField={(field) => (
                <TextFieldUI
                  {...field}
                  disabled={isPending}
                  label="کد اکونومی"
                  required
                />
              )}
            />
          </div>

          {/* description */}
          <div className="!space-y-1">
            <FormField
              control={control}
              name="description"
              errors={errors}
              renderField={(field) => (
                <TextAreaUI
                  {...field}
                  disabled={isPending}
                  label="توضیحات"
                  multiline
                  minRows={3}
                  required
                />
              )}
            />
          </div>
        </div>

        <SubmitButtons onCancel={onClose} />
      </form>
    </DialogUI>
  );
}
