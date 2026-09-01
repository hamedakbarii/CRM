import { z } from "zod";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Checkbox, FormControlLabel } from "@mui/material";

import { useAbortableCall } from "@/shared/hooks/useAbortableCall";
import { numberCheck } from "@/shared/lib/helper/numberCheck";
import { createCustomerContact } from "@/shared/modules/customerContacts/services";

import toast from "@/shared/ui/toast";
import { DialogUI } from "@/shared/ui/dialogUI";
import { FormField } from "@/shared/ui/formField";
import { TextAreaUI } from "@/shared/ui/textAreaUI";
import {
  AutocompleteUI,
  // IAutoCompleteUIOptions,
} from "@/shared/ui/autoCompleteUI";
import { SubmitButtons } from "@/shared/ui/submitButtons";

import { useCustomerContactsCtx } from "../context/hooks";

import { AddCustomerContactSchema } from "@/shared/modules/customerContacts/schema";
import {
  JobPosition,
  // JobPositionLabels,
} from "@/shared/constants/enums/jobPosition";
import { getPositionsInOrganization } from "@/shared/services";
import { ILoadMoreParams } from "@/shared/constants/types";
import { useEffect, useState } from "react";

interface AddCustomerContactProps {
  onClose: () => void;
}

type IForm = z.infer<typeof AddCustomerContactSchema>;

export const AddCustomerContact = ({ onClose }: AddCustomerContactProps) => {
  const {
    states: { customerId },
    handlers: { getCustomerContactsList },
  } = useCustomerContactsCtx();

  const [positionOptions, setPositionOptions] = useState<any>();

  const {
    control,
    formState: { errors },
    handleSubmit,
    reset,
  } = useForm<IForm>({
    defaultValues: {
      fullName: "",
      email: null,
      phone: "",
      position: JobPosition.None,
      isPrimaryForSoftware: false,
    },
    resolver: zodResolver(AddCustomerContactSchema),
  });

  const handleClose = () => {
    reset();
    onClose();
  };

  const loadPositionOptions = async (
    _params?: ILoadMoreParams,
    signal?: AbortSignal,
  ) => {
    const { data } = await getPositionsInOrganization({ signal });

    if (!data) return undefined;

    const options = data.map((d) => ({
      label: d.label,
      value: d.key,
    }));

    setPositionOptions(options);
    return data;
  };

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    loadPositionOptions();
  }, []);

  const { isPending, onSubmit } = useAbortableCall(
    async (values: IForm, { signal }) => {
      const { data } = await createCustomerContact(
        {
          fullName: values.fullName,
          email: values.email ?? undefined,
          phone: values.phone,
          position: values.position,
          isPrimaryForSoftware: values?.isPrimaryForSoftware,
          sendMessage: true,
        },
        customerId,
        {
          signal,
        },
      );

      return data;
    },
    (data) => {
      if (data) toast.success(data);

      getCustomerContactsList({});
      handleClose();
    },
    (error) => console.error("ERROR_IN_ADDING_CUSTOMER_CONTACT_FORM", error),
  );

  return (
    <DialogUI
      open
      title="افزودن مخاطب مشتری"
      onClose={handleClose}
      contentClassName="!pb-14 !pt-4"
    >
      <form
        onSubmit={handleSubmit(onSubmit)}
        className="grid grid-cols-1 sm:grid-cols-2 gap-3"
      >
        {/* fullName */}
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

        {/* phone */}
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

        {/* position */}
        <div className="!space-y-1">
          <FormField
            control={control}
            name="position"
            errors={errors}
            renderField={(field) => (
              <AutocompleteUI
                {...field}
                disabled={isPending}
                label="سمت"
                selectOption={positionOptions!}
                value={
                  positionOptions?.find((o) => o.key === field.value) || null
                }
                onChange={(o) => field.onChange(o ? o.value : null)}
                required
              />
            )}
          />
        </div>

        {/* email */}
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

        {/* isPrimaryForSoftware */}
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
