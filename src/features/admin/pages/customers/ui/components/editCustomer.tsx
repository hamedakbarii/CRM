import { useForm } from "react-hook-form";
import { z } from "zod";
import { zodResolver } from "@hookform/resolvers/zod";
import { useAbortableCall } from "@/shared/hooks/useAbortableCall";

import { editCustomer } from "../../services";

import toast from "@/shared/ui/toast";
import { DialogUI } from "@/shared/ui/dialogUI";
import { FormField } from "@/shared/ui/formField";
import { FileUploadUI } from "@/shared/ui/fileUploadUI";
import { AutocompleteCustom } from "@/shared/ui/autoCompleteUI";
import { TextFieldUI } from "@/shared/ui/textFieldUI";
import { SubmitButtons } from "@/shared/ui/submitButtons";

import { useCustomersCtx } from "../context/hooks";

import { EditCustomerSchema } from "../../schema";
import { AccountType, AccountTypeLabel } from "@/shared/constants/enums/accountType";
import { ICONS } from "@/shared/constants/icons";

interface EditCustomerProps {
  onClose: () => void;
}

const accountTypeOptions = Object.entries(AccountType)
  .filter(([, v]) => typeof v === "number")
  .map(([, v]) => ({
    label: AccountTypeLabel[v as AccountType],
    value: v as AccountType,
  }));
type IForm = z.infer<typeof EditCustomerSchema>;

export const EditCustomer = ({ onClose }: EditCustomerProps) => {
  const {
    states: { selectedCustomer },
    handlers: { getCustomersList },
  } = useCustomersCtx();
  const {
    control,
    formState: { errors },
    handleSubmit,
    reset,
  } = useForm<IForm>({
    defaultValues: {
      name: selectedCustomer?.name ?? "",
      userName: selectedCustomer?.userName ?? "",
      accountType: selectedCustomer?.accountType ?? AccountType.None,
      picture: selectedCustomer?.picture ?? null,
    },
    resolver: zodResolver(EditCustomerSchema),
  });

  const handleClose = () => {
    reset();
    onClose();
  };

  const { isPending, onSubmit } = useAbortableCall(
    async (values: IForm, { signal }) => {
      if (!selectedCustomer) return;

      let picture: string | undefined;
      let pictureExtension: string | undefined;
      if (values.picture && typeof values.picture !== "string") {
        picture = values.picture.base64;
        pictureExtension = `.${(
          values.picture.path.split(".").pop() || "png"
        ).toLocaleLowerCase()}`;
      }

      const { message } = await editCustomer(
        {
          userId: selectedCustomer.userId,
          name: values.name,
          userName: values.userName,
          accountType: values.accountType,
          picture,
          pictureExtension,
        },
        {
          signal,
        }
      );

      return message;
    },
    (message) => {
      if (message) toast.success(message);

      getCustomersList({});
      handleClose();
    },
    (error) => console.error("ERROR_IN_EDITING_CUSTOMER_FORM", error)
  );

  return (
    <DialogUI
      open
      title={`ویرایش مشتری ${selectedCustomer?.userName}`}
      onClose={handleClose}
      contentClassName="!pb-12 !pt-4"
    >
      <form onSubmit={handleSubmit(onSubmit)} className="space-y-3">
        <div className="!space-y-1 w-full">
          <FormField
            control={control}
            name="picture"
            errors={errors}
            renderField={(field) => (
              <FileUploadUI
                {...field}
                disabled={isPending}
                className="size-44 min-h-fit rounded-full"
                imageClassName="size-[150px]"
                fileWrapperClassName="mx-auto w-fit"
                inputLabel={<ICONS.Image />}
              />
            )}
          />
        </div>
        <div className="!space-y-1">
          <FormField
            control={control}
            name="userName"
            errors={errors}
            renderField={(field) => (
              <TextFieldUI {...field} disabled={isPending} label="نام کاربری" />
            )}
          />
        </div>
        <div className="!space-y-1">
          <FormField
            control={control}
            name="name"
            errors={errors}
            renderField={(field) => (
              <TextFieldUI {...field} disabled={isPending} label="نام" />
            )}
          />
        </div>
        <div className="!space-y-1">
          <FormField
            control={control}
            name="accountType"
            errors={errors}
            renderField={(field) => (
              <AutocompleteCustom
                {...field}
                disabled={isPending}
                label="نوع حساب"
                selectOption={accountTypeOptions}
                value={
                  accountTypeOptions.find((o) => o.value === field.value) ||
                  null
                }
                onChange={(o) => field.onChange(o ? o.value : AccountType.None)}
              />
            )}
          />
        </div>

        <div className="absolute right-1/2 translate-x-1/2 bottom-0 flex items-center justify-center gap-2 sm:col-span-2">
          <SubmitButtons
            loading={isPending}
            disabled={isPending}
            cancelLabel="لغو"
            onCancel={handleClose}
          />
        </div>
      </form>
    </DialogUI>
  );
};
