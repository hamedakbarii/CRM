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
import {
  AutocompleteUI,
  IAutoCompleteUIOptions,
} from "@/shared/ui/autoCompleteUI";
import { SubmitButtons } from "@/shared/ui/submitButtons";

import { useCustomerContactsCtx } from "../context/hooks";

import { AddCustomerContactSchema } from "@/shared/modules/customerContacts/schema";
import {
  JobPosition,
  JobPositionLabels,
} from "@/shared/constants/enums/jobPosition";
import { useState } from "react";
import { getPrefixSelectList } from "@/features/employee/pages/SalesProspect/services";
import { ILoadMoreParams } from "@/shared/constants/types";

interface EditCustomerContactProps {
  onClose: () => void;
}

interface IPositionResponse {
  value?: number;
  id?: number;
  key?: number;
  label?: string;
}

const jobPositionOptions = Object.entries(JobPosition)
  .filter(([, v]) => typeof v === "number")
  .map(([, v]) => ({
    label: JobPositionLabels[v as JobPosition],
    value: v as JobPosition,
  }));

const normalizePositionLabel = (label?: string) =>
  label?.replace(/\s*بخش\s*$/, "").trim();

type IForm = z.infer<typeof AddCustomerContactSchema>;

export const EditCustomerContact = ({ onClose }: EditCustomerContactProps) => {
  const {
    states: { customerContact },
    handlers: { getCustomerContactsList },
  } = useCustomerContactsCtx();

  const [prefixOptions, setPrefixOptions] = useState<
    IAutoCompleteUIOptions<string, number>[]
  >(() =>
    customerContact?.personPrefix
      ? [
          {
            label: customerContact.personPrefix.label,
            value: customerContact.personPrefix.key,
          },
        ]
      : [],
  );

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

  const position = customerContact?.position;
  const positionResponse = position as unknown as IPositionResponse;
  const positionValue =
    typeof position === "number"
      ? position
      : (positionResponse?.key ??
        positionResponse?.value ??
        positionResponse?.id ??
        jobPositionOptions.find(
          (option) =>
            normalizePositionLabel(option.label) ===
            normalizePositionLabel(positionResponse?.label),
        )?.value);

  const positionOptions =
    typeof position === "object" && positionResponse?.label && positionValue
      ? [
          {
            label: positionResponse.label,
            value: positionValue,
          },
          ...jobPositionOptions.filter(
            (option) => option.value !== positionValue,
          ),
        ]
      : jobPositionOptions;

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
      position:
        positionValue ??
        positionResponse?.value ??
        positionResponse?.id ??
        positionResponse?.key ??
        JobPosition.None,
      isPrimaryForSoftware: customerContact?.isPrimaryForSoftware ?? false,
      personPrefix: customerContact?.personPrefix?.key,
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

      const { data } = await editCustomerContact(
        {
          id: customerContact.id,
          fullName: values.fullName,
          isPrimaryForSoftware: values.isPrimaryForSoftware,
          phone: values.phone,
          position: values.position,
          email: values.email ?? undefined,
          personPrefix: values.personPrefix,
          sendMessage: true,
        },
        {
          signal,
        },
      );

      return data;
    },
    (data) => {
      if (data) toast.success(data[0]);

      getCustomerContactsList({});
      handleClose();
    },
    (error) => console.error("ERROR_IN_ADDING_CUSTOMER_CONTACT_FORM", error),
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
        {/* prefix */}
        <div className="space-y-1!">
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
                required
                label="پیشوند"
                onLoadMore={loadGenderOptions}
                onChange={(option) => field.onChange(option?.value)}
              />
            )}
          />
        </div>

        {/* name */}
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
        <div className="space-y-1!">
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
        <div className="space-y-1!">
          <FormField
            control={control}
            name="position"
            errors={errors}
            renderField={(field) => (
              <AutocompleteUI
                {...field}
                disabled={isPending}
                label="نقش"
                selectOption={positionOptions}
                value={
                  positionOptions.find((o) => o.value === field.value) || null
                }
                onChange={(o) => field.onChange(o ? o.value : null)}
                required
              />
            )}
          />
        </div>

        {/* email */}
        <div className="space-y-1!">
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
              />
            )}
          />
        </div>

        {/*  isPrimaryForSoftware */}
        <div className="space-y-1!">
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
