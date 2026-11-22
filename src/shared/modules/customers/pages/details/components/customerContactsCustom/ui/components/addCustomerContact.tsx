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
  IAutoCompleteUIOptions,
} from "@/shared/ui/autoCompleteUI";
import { SubmitButtons } from "@/shared/ui/submitButtons";

import { useCustomerContactsCtx } from "../context/hooks";

import { AddCustomerContactSchema } from "@/shared/modules/customerContacts/schema";
import { JobPosition } from "@/shared/constants/enums/jobPosition";
import { getPositionsInOrganization } from "@/shared/services";
import { ILoadMoreParams } from "@/shared/constants/types";
import { useEffect, useState } from "react";
import { getPrefixSelectList } from "@/features/employee/pages/SalesProspect/services";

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
  const [prefixOptions, setPrefixOptions] = useState<
    IAutoCompleteUIOptions<string, number>[]
  >([]);

  const {
    control,
    formState: { errors },
    handleSubmit,
    reset,
  } = useForm<IForm>({
    defaultValues: {
      fullName: "",
      email: "",
      phone: "",
      position: JobPosition.None,
      isPrimaryForSoftware: false,
      sendMessage: true,
      personPrefix: undefined,
    },
    resolver: zodResolver(AddCustomerContactSchema) as any,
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

  const loadGenderOptions = async (
    params: ILoadMoreParams,
    signal?: AbortSignal,
  ) => {
    const { data } = await getPrefixSelectList(
      {
        Q: params.searchedValue,
        PageNumber: params.PageNumber,
        PageSize: params.PageSize,
      },
      { signal },
    );

    if (!data) return;

    const newOptions = data.map((d) => ({
      label: d.label,
      value: d.key,
    }));

    setPrefixOptions((prev) => {
      const merged =
        params.PageNumber === 1 ? newOptions : [...prev, ...newOptions];

      return merged.filter(
        (item, index, self) =>
          index === self.findIndex((x) => x.value === item.value),
      );
    });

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
          email: values.email || undefined,
          phone: values.phone,
          position: values.position,
          isPrimaryForSoftware: values.isPrimaryForSoftware,
          sendMessage: values.sendMessage ?? true,
          personPrefix: values.personPrefix,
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

  const handleFormSubmit = (values: IForm) => {
    onSubmit(values);
  };

  return (
    <DialogUI
      open
      title="افزودن مخاطب مشتری"
      onClose={handleClose}
      contentClassName="!pb-14 !pt-4"
    >
      <form
        onSubmit={handleSubmit(handleFormSubmit)}
        className="grid grid-cols-1 sm:grid-cols-2 gap-3"
      >
        <div className="grid grid-cols-[minmax(150px,170px)_1fr] items-start gap-2 lg:col-span-2">
          <FormField
            control={control}
            name="personPrefix"
            errors={errors}
            renderField={(field) => (
              <AutocompleteUI
                {...field}
                selectOption={prefixOptions}
                value={
                  prefixOptions.find((x) => x.value === field.value) ?? null
                }
                label="پیشوند"
                onLoadMore={loadGenderOptions}
                onChange={(option) => field.onChange(option?.value)}
              />
            )}
          />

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
                selectOption={positionOptions ?? []}
                value={
                  positionOptions?.find((o: any) => o.value === field.value) ??
                  null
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
                onChange={field.onChange}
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
                    onChange={(_, checked) => field.onChange(checked)}
                  />
                }
              />
            )}
          />
        </div>

        {/* sendMessage */}
        <div className="!space-y-1">
          <FormField
            control={control}
            name="sendMessage"
            errors={errors}
            renderField={(field) => (
              <FormControlLabel
                disabled={isPending}
                label="ارسال پیام"
                control={
                  <Checkbox
                    size="small"
                    checked={field.value ?? true}
                    onChange={(_, checked) => field.onChange(checked)}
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
