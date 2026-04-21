import { z } from "zod";
import { useMemo, useState } from "react";
import { useForm, useController } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Checkbox, FormControlLabel, Stack } from "@mui/material";

import { getCustomersSelectListNotPagination } from "@/shared/services";
import { useAbortableCall } from "@/shared/hooks/useAbortableCall";
import { sendSmsToCustomers } from "../../services";
import { toPersianDigits } from "@/shared/lib/helper/dateTimeHelper";

import { TooltipUI } from "@/shared/ui/tooltipUI";
import toast from "@/shared/ui/toast";
import { DialogUI } from "@/shared/ui/dialogUI";
import { FormField } from "@/shared/ui/formField";
import { AutocompleteMultipleUI } from "@/shared/ui/autocompleteMultipleUI";
import { SubmitButtons } from "@/shared/ui/submitButtons";
import { TextFieldUI } from "@/shared/ui/textFieldUI";

import { useCustomersCtx } from "../context/hooks";

import { SendSmsSchema } from "../../schema";
import { ILoadMoreParams } from "@/shared/constants/types";
import { IAutoCompleteUIOptions } from "@/shared/ui/autoCompleteUI";

interface SendSmsProps {
  onClose: () => void;
}

type IForm = z.infer<typeof SendSmsSchema>;

export const SendSms = ({ onClose }: SendSmsProps) => {
 
  const {
    states: {
      name,
      accountType,
      centerType,
      iranCity,
      guideName,
      softwareStatus,
      serviceType,
      serverType,
      uniqueId,
      status,
      managementFollowUp,
      centerDetailsTypes,
      departmentTypes,
      pageSize,
      selectedCustomer,
      customersList
    },
  } = useCustomersCtx();

   const allCustomersOptions = useMemo(() => {
    if (!customersList?.list) return [];
    return customersList.list.map((customer) => ({
      label: customer.displayName,
      value: customer.customerId,
      picture: customer.picture?.startsWith("/") ? customer.picture : null,
    }));
  }, [customersList]);




 const {
    formState: { errors },
    control,
    handleSubmit,
    reset,
  } = useForm<IForm>({
    defaultValues: {
      customers: selectedCustomer 
        ? [{ 
            value: selectedCustomer.customerId, 
            label: selectedCustomer.displayName 
          }] 
        : allCustomersOptions,
      message: "",
    },
    resolver: zodResolver(SendSmsSchema),
  });
  const {
    field: { value: sendAll },
  } = useController({
    control,
    name: "sendAll",
  });







  const [customerOptions, setCustomerOptions] = useState<
    IAutoCompleteUIOptions<string, number, never, string | null>[]
  >([]);

  const loadCustomerOptions = async (
    params: ILoadMoreParams,
    signal?: AbortSignal
  ) => {
    const { data } = await getCustomersSelectListNotPagination(
      {
        Q: params.searchedValue
          ? params.searchedValue
          : name
            ? name
            : undefined,
        AccountType: accountType !== null ? accountType : undefined,
        CenterType: centerType !== null ? centerType : undefined,
        IranCityId: iranCity ? iranCity.value : undefined,
        GuideName: guideName ? guideName : undefined,
        SoftwareStatus: softwareStatus !== null ? softwareStatus : undefined,
        ServiceType: serviceType !== null ? serviceType : undefined,
        ServerType: serverType !== null ? serverType : undefined,
        CenterUniqId: uniqueId ? uniqueId : undefined,
        Status: status !== null ? Boolean(status) : undefined,
        ManagementFollowUp:
          managementFollowUp !== null ? Boolean(managementFollowUp) : undefined,
        CenterDetailsType:
          centerDetailsTypes.length > 0
            ? centerDetailsTypes.map((o) => o.value)
            : undefined,
        DepartmentType:
          departmentTypes.length > 0
            ? departmentTypes.map((o) => o.value)
            : undefined,
        PageNumber: params.PageNumber,
        PageSize: params.PageSize,
      },
      { signal }
    );
    if (!data) return;

    const newOptions = data.list.map((d) => ({
      label: d.name,
      value: d.id,
      picture: d.picture?.startsWith("/") ? d.picture : null,
    }));

    // setValue("customers", newOptions);
    setCustomerOptions((prev) =>
      params.PageNumber === 1 ? [...newOptions] : [...prev, ...newOptions]
    );

    return data;
  };

  const handleClose = () => {
    reset();
    onClose();
  };

  const { isPending, onSubmit } = useAbortableCall(
    async (values: IForm, { signal }) => {
      const { message } = await sendSmsToCustomers(
        {
          customerIds:
            !values.sendAll && values.customers
              ? values.customers.map((c) => c.value)
              : undefined,
          sendAll: values.sendAll ? values.sendAll : undefined,
          message: values.message,
        },
        { signal }
      );
      return message;
    },
    (message) => {
      if (message) toast.success(message);

      handleClose();
    }
  );

  return (
    <DialogUI
      open
      title="ارسال پیامک"
      onClose={handleClose}
      contentClassName="!pb-14 !pt-3 relative"
    >
      <form onSubmit={handleSubmit(onSubmit)} className="space-y-3">
        <div className="!space-y-1">
          <FormField
            control={control}
            name="customers"
            errors={errors}
            renderField={(field) => (
              <AutocompleteMultipleUI
                {...field}
                label="مشتری"
                disabled={isPending || sendAll}
                selectOption={customerOptions}
                onLoadMore={loadCustomerOptions}
                pageSize={pageSize}
                limitTags={4}
              />
            )}
          />
        </div>
        <div className="!space-y-1">
          <FormField
            control={control}
            name="message"
            errors={errors}
            renderField={(field) => {
              const text = field.value;
              const totalPages = Math.ceil((text?.length || 0) / 72);
              const totalCharacters = text?.length || 0;
              return (
                <Stack className="relative w-full !h-[calc(100%-130px)]">
                  <TextFieldUI {...field} label="متن" multiline minRows={10} />
                  <TooltipUI title="تعداد صفحه / تعداد کارکتر">
                    <p className="absolute -bottom-2 left-0 border border-gray-200 bg-white rounded-sm shadow-sm text-sm py-[2px] px-1">
                      {`${toPersianDigits(totalPages)} / ${toPersianDigits(
                        totalCharacters
                      )}`}
                    </p>
                  </TooltipUI>
                </Stack>
              );
            }}
          />
        </div>

        <div className="!space-y-1">
          <FormField
            control={control}
            name="sendAll"
            errors={errors}
            renderField={(field) => (
              <FormControlLabel
                disabled={isPending}
                label="ارسال برای همه"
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
