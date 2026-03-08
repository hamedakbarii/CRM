import moment from "jalali-moment";
import { useForm } from "react-hook-form";
import { z } from "zod";
import { useState } from "react";
import { useParams } from "react-router-dom";
import { zodResolver } from "@hookform/resolvers/zod";

import { useAbortableCall } from "@/shared/hooks/useAbortableCall";
import { editSupportContract } from "../../services";
import { convertISOToDayValue } from "@/shared/lib/helper/dateTimeHelper";
import {
  getProductsSelectList,
  getSupportContractSelectList,
} from "@/shared/services";

import toast from "@/shared/ui/toast";
import { DialogUI } from "@/shared/ui/dialogUI";
import { FormField } from "@/shared/ui/formField";
import { TextFieldUI } from "@/shared/ui/textFieldUI";
import { SubmitButtons } from "@/shared/ui/submitButtons";
import { AutocompleteUI } from "@/shared/ui/autoCompleteUI";
import { DatePickerUI } from "@/shared/ui/datePicker";

import { useSupportContractsCtx } from "../context/hooks";

import { AddSupportContractSchema } from "../../schema";
import { IAutoCompleteUIOptions } from "@/shared/ui/autoCompleteUI";
import { ILoadMoreParams } from "@/shared/constants/types";

interface EditSupportContractProps {
  onClose: () => void;
}

type IForm = z.infer<typeof AddSupportContractSchema>;

export const EditSupportContract = ({ onClose }: EditSupportContractProps) => {
  const { customerId } = useParams<{ customerId: string }>();
  const {
    states: { selectedSupportContract },
    handlers: { getSupportContractsList },
  } = useSupportContractsCtx();
  const {
    control,
    formState: { errors },
    handleSubmit,
    reset,
  } = useForm<IForm>({
    defaultValues: {
      fromDate: selectedSupportContract
        ? convertISOToDayValue(selectedSupportContract.startDate)
        : null,
      upToDate: selectedSupportContract
        ? convertISOToDayValue(selectedSupportContract.endDate)
        : null,
      contract: {
        label: selectedSupportContract?.contract.name ?? "",
        value: selectedSupportContract?.contract.id ?? 0,
      },
      product: {
        label: selectedSupportContract?.productName ?? "",
        value: selectedSupportContract?.productId ?? 0,
      },
      description: selectedSupportContract?.description ?? "",
    },
    resolver: zodResolver(AddSupportContractSchema),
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
    const { data } = await getSupportContractSelectList(
      {
        Q: params.searchedValue,
        PageNumber: params.PageNumber,
        PageSize: params.PageSize,
      },
      { signal }
    );
    if (!data) return;

    const newOptions = data.list.map((d) => ({
      label: d.contractName,
      value: d.contractId,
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
      if (!selectedSupportContract) return null;

      const { fromDate, upToDate } = values;
      if (!fromDate || !upToDate) return null;

      const startDate = moment(
        `${fromDate.year}/${fromDate.month}/${fromDate.day}`,
        "jYYYY/jMM/jDD"
      ).toISOString();
      const endDate = moment(
        `${upToDate.year}/${upToDate.month}/${upToDate.day}`,
        "jYYYY/jMM/jDD"
      ).toISOString();

      const { message } = await editSupportContract(
        {
          id: selectedSupportContract.id,
          contractId: values.contract.value,
          customerId: Number(customerId),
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
    (error) => console.error("ERROR_IN_EDITING_SUPPORT_CONTRACT_FORM", error)
  );

  return (
    <DialogUI
      open
      title="ویرایش قرارداد پشتیبانی"
      onClose={handleClose}
      contentClassName="!pb-12 !pt-4"
    >
      <form onSubmit={handleSubmit(onSubmit)} className="space-y-3 min-h-80">
        <div className="!space-y-1">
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
        <div className="!space-y-1">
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
                required
              />
            )}
          />
        </div>
        <div className="flex flex-col sm:flex-row gap-1.5 w-full">
          <div className="!space-y-1 w-full">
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
          <div className="!space-y-1 w-full">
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

        <div className="!space-y-1 sm:col-span-2">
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
                minRows={7}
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
