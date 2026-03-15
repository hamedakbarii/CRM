import { z } from "zod";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Checkbox, FormControlLabel } from "@mui/material";

import { editCustomerContact } from "@/shared/modules/customerContacts/services";
import { useAbortableCall } from "@/shared/hooks/useAbortableCall";
import { numberCheck } from "@/shared/lib/helper/numberCheck";

import toast from "@/shared/ui/toast";
import { DialogUI } from "@/shared/ui/dialogUI";
import { FormField } from "@/shared/ui/formField";
import { TextAreaUI } from "@/shared/ui/textAreaUI";
import { AutocompleteUI } from "@/shared/ui/autoCompleteUI";
import { SubmitButtons } from "@/shared/ui/submitButtons";

import { useCustomerContactsCtx } from "../context/hooks";

import { AddCustomerContactSchema } from "@/shared/modules/customerContacts/schema";
import {
  JobPosition,
  JobPositionLabels,
} from "@/shared/constants/enums/jobPosition";

interface EditCustomerContactProps {
  onClose: () => void;
}

const jobPositionOptions = Object.entries(JobPosition)
  .filter(([, v]) => typeof v === "number")
  .map(([, v]) => ({
    label: JobPositionLabels[v as JobPosition],
    value: v as JobPosition,
  }));
type IForm = z.infer<typeof AddCustomerContactSchema>;

export const EditCustomerContact = ({ onClose }: EditCustomerContactProps) => {
  const {
    states: { customerId, customerContact },
    handlers: { getCustomerContactsList },
  } = useCustomerContactsCtx();
  const {
    control,
    formState: { errors },
    handleSubmit,
    reset,
  } = useForm<IForm>({
    defaultValues: {
      fullName: customerContact?.fullName ?? "",
      email: customerContact?.email ? customerContact?.email : null,
      phone: customerContact?.phone ?? "",
      position: customerContact?.position ?? JobPosition.None,
      isPrimaryForSoftware: customerContact?.isPrimaryForSoftware ?? false,
    },
    resolver: zodResolver(AddCustomerContactSchema),
  });

  const handleClose = () => {
    reset();
    onClose();
  };

  const { isPending, onSubmit } = useAbortableCall(
    async (values: IForm, { signal }) => {
      if (!customerContact) return;

      const { message } = await editCustomerContact(
        {
          id: customerContact.id,
          customerId,
          fullName: values.fullName,
          isPrimaryForSoftware: values.isPrimaryForSoftware,
          phone: values.phone,
          position: values.position,
          email: values.email ?? undefined,
        },
        {
          signal,
        }
      );

      return message;
    },
    (message) => {
      if (message) toast.success(message);

      getCustomerContactsList({});
      handleClose();
    },
    (error) => console.error("ERROR_IN_ADDING_CUSTOMER_CONTACT_FORM", error)
  );

  return (
    <DialogUI
      open
      title={`ویرایش مخاطب ${customerContact?.fullName}`}
      onClose={handleClose}
      contentClassName="!pb-14 !pt-4"
    >
      <form
        onSubmit={handleSubmit(onSubmit)}
        className="grid grid-cols-1 sm:grid-cols-2 gap-3"
      >
        <div className="!space-y-1">
          <FormField
            control={control}
            name="fullName"
            errors={errors}
            renderField={(field) => (
              <TextAreaUI
                {...field}
                disabled={isPending}
                label="نام"
                required
              />
            )}
          />
        </div>
        <div className="!space-y-1">
          <FormField
            control={control}
            name="phone"
            errors={errors}
            renderField={(field) => (
              <TextAreaUI
                {...field}
                disabled={isPending}
                label="شماره تلفن"
                onChange={(v) => numberCheck(v, field.onChange)}
                required
              />
            )}
          />
        </div>
        <div className="!space-y-1">
          <FormField
            control={control}
            name="position"
            errors={errors}
            renderField={(field) => (
              <AutocompleteUI
                {...field}
                disabled={isPending}
                label="نقش"
                selectOption={jobPositionOptions}
                value={
                  jobPositionOptions.find((o) => o.value === field.value) ||
                  null
                }
                onChange={(o) => field.onChange(o ? o.value : null)}
                required
              />
            )}
          />
        </div>

        <div className="!space-y-1">
          <FormField
            control={control}
            name="email"
            errors={errors}
            renderField={(field) => (
              <TextAreaUI
                {...field}
                disabled={isPending}
                type="email"
                label="ایمیل"
                onChange={(v) => numberCheck(v, field.onChange)}
              />
            )}
          />
        </div>

        <div className="!space-y-1">
          <FormField
            control={control}
            name="isPrimaryForSoftware"
            errors={errors}
            renderField={(field) => (
              <FormControlLabel
                disabled={isPending}
                label="مسئول استفاده از نرم‌افزار"
                control={
                  <Checkbox
                    {...field}
                    size="small"
                    checked={field.value}
                    onChange={(_, c) => field.onChange(c)}
                  />
                }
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
