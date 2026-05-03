import moment from "jalali-moment";
import { useController, useForm } from "react-hook-form";
import { z } from "zod";
import { useState } from "react";
import { zodResolver } from "@hookform/resolvers/zod";

import { useAbortableCall } from "@/shared/hooks/useAbortableCall";
import { createSupportContract } from "@/shared/modules/supportContracts/services";
import {
  getContractSelectList,
  getProductsSelectList,
} from "@/shared/services";

import toast from "@/shared/ui/toast";
import { DialogUI } from "@/shared/ui/dialogUI";
import { FormField } from "@/shared/ui/formField";
import { TextFieldUI } from "@/shared/ui/textFieldUI";
import { SubmitButtons } from "@/shared/ui/submitButtons";
import { AutocompleteUI } from "@/shared/ui/autoCompleteUI";
import { DatePickerUI } from "@/shared/ui/datePicker";

import { useSupportContractsCtx } from "../context/hooks";

import { AddSupportContractSchema } from "@/shared/modules/supportContracts/schema";
import { IAutoCompleteUIOptions } from "@/shared/ui/autoCompleteUI";
import { ILoadMoreParams } from "@/shared/constants/types";
import { utils } from "@hassanmojab/react-modern-calendar-datepicker";

interface AddSupportContractProps {
  onClose: () => void;
}

type IForm = z.infer<typeof AddSupportContractSchema>;

export const AddSupportContract = ({ onClose }: AddSupportContractProps) => {
  const {
    states: { customerId },
    handlers: { getSupportContractsList },
  } = useSupportContractsCtx();
  const today = utils("fa").getToday()
  const oneYearLater = { ...today, year: today.year + 1 };
  console.log("today", today)
  const {
    control,
    formState: { errors },
    handleSubmit,
    reset,
  } = useForm<IForm>({
    defaultValues: {
      fromDate: today,
      upToDate: oneYearLater,
      contract: {
        label: "",
        value: 0,
      },
      product: {
        label: "",
        value: 0,
      },
      description: "",
    },
    resolver: zodResolver(AddSupportContractSchema),
  });
  const {
    field: { value: fromDate },
  } = useController({
    control,
    name: "fromDate",
  });

  const [contractOptions, setContractOptions] = useState<
    IAutoCompleteUIOptions<string, number>[]
  >([]);
  const [productsOptions, setProductsOptions] = useState<
    IAutoCompleteUIOptions<string, number>[]
  >([]);

  const handleClose = () => {
    reset();
    onClose();
  };

  const loadContractOptions = async (
    params: ILoadMoreParams,
    signal?: AbortSignal
  ) => {
    const { data } = await getContractSelectList(
      {
        Q: params.searchedValue,
        PageNumber: params.PageNumber,
        PageSize: params.PageSize,
      },
      { signal }
    );
    if (!data) return;

    const newOptions = data.list.map((d) => ({
      label: d.name,
      value: d.id,
    }));

    setContractOptions((prev) =>
      params.PageNumber === 1 ? [...newOptions] : [...prev, ...newOptions]
    );

    return data;
  };

  const loadProductsOptions = async (
    params: ILoadMoreParams,
    signal?: AbortSignal
  ) => {
    const { data } = await getProductsSelectList(
      {
        Q: params.searchedValue,
        PageNumber: params.PageNumber,
        PageSize: params.PageSize,
      },
      { signal }
    );
    if (!data) return;

    const newOptions = data.list.map((d) => ({
      label: d.name,
      value: d.id,
    }));

    setProductsOptions((prev) =>
      params.PageNumber === 1 ? [...newOptions] : [...prev, ...newOptions]
    );

    return data;
  };

  const { isPending, onSubmit } = useAbortableCall(
    async (values: IForm, { signal }) => {
      const { fromDate, upToDate } = values;
      if (!fromDate || !upToDate) return null;

      const startDate = moment(
        `${fromDate.year}/${fromDate.month}/${fromDate.day}`,
        "jYYYY/jMM/jDD"
      )
        .hour(12)
        .minute(0)
        .second(0)
        .utcOffset(4, false)
        .toISOString();

      const endDate = moment(
        `${upToDate.year}/${upToDate.month}/${upToDate.day}`,
        "jYYYY/jMM/jDD"
      )
        .hour(12)
        .minute(0)
        .second(0)
        .utcOffset(4, false)
        .toISOString();

      const { message } = await createSupportContract(
        {
          contractId: values.contract.value,
          customerId,
          productId: values.product.value,
          endDate,
          startDate,
          description: values.description ?? undefined,
        },
        {
          signal,
        }
      );

      return message;
    },
    (message) => {
      if (message) toast.success(message);

      getSupportContractsList({});
      handleClose();
    },
    (error) => console.error("ERROR_IN_ADDING_SUPPORT_CONTRACT_FORM", error)
  );

  return (
    <DialogUI
      open
      title="افزودن قرارداد پشتیبانی"
      onClose={handleClose}
      contentClassName="!pb-12 !pt-4"
      maxWidth="md"
    >
      <form onSubmit={handleSubmit(onSubmit)} className="min-h-110 space-y-3">
        <div className="flex items-center gap-3 w-full">
          <div className="!space-y-1 w-1/2">
            <FormField
              control={control}
              name="fromDate"
              errors={errors}
              renderField={(field) => (
                <DatePickerUI
                  {...field}
                  fullWidth
                  disabled={isPending}
                  label="تاریخ شروع"
                  mode="single"
                  required
                />
              )}
            />
          </div>
          <div className="!space-y-1 w-1/2">
            <FormField
              control={control}
              name="upToDate"
              errors={errors}
              renderField={(field) => (
                <DatePickerUI
                  {...field}
                  fullWidth
                  disabled={isPending}
                  label="تاریخ پایان"
                  mode="single"
                  minimummDate={fromDate ?? undefined}
                  required
                />
              )}
            />
          </div>
        </div>
        <div className="flex items-center gap-3">
          <div className="!space-y-1 w-1/2">
            <FormField
              control={control}
              name="contract"
              errors={errors}
              renderField={(field) => (
                <AutocompleteUI
                  {...field}
                  disabled={isPending}
                  selectOption={contractOptions}
                  label="قرارداد"
                  onLoadMore={loadContractOptions}
                  required
                />
              )}
            />
          </div>
          <div className="!space-y-1 w-1/2">
            <FormField
              control={control}
              name="product"
              errors={errors}
              renderField={(field) => (
                <AutocompleteUI
                  {...field}
                  disabled={isPending}
                  selectOption={productsOptions}
                  label="محصول"
                  onLoadMore={loadProductsOptions}
                  required
                />
              )}
            />
          </div>
        </div>

        <div className="!space-y-1">
          <FormField
            control={control}
            name="description"
            errors={errors}
            renderField={(field) => (
              <TextFieldUI
                {...field}
                disabled={isPending}
                fullWidth
                label="توضیحات"
                multiline
                minRows={12}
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
