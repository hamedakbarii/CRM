// features/admin/pages/supportAndContracts/ui/components/editSupportContract.tsx
import { z } from "zod";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import moment from "jalali-moment";
import { useState } from "react";

import { useAbortableCall } from "@/shared/hooks/useAbortableCall";
import { editSupportContract } from "@/shared/modules/supportContracts/services";
import { convertISOToDayValue } from "@/shared/lib/helper/dateTimeHelper";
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

import { useSupportContractsCtx } from "../context/hook";

import { AddSupportContractSchema } from "@/shared/modules/supportContracts/schema";
import { IAutoCompleteUIOptions } from "@/shared/ui/autoCompleteUI";
import { ILoadMoreParams } from "@/shared/constants/types";

interface EditSupportContractProps {
  onClose: () => void;
}

type IForm = z.infer<typeof AddSupportContractSchema>;

export const EditSupportContractModal = ({ onClose }: EditSupportContractProps) => {
  const {
    states: { supportContract, selectedSupportContract },
    handlers: { getSupportContractsList },
  } = useSupportContractsCtx();

  // استفاده از selectedSupportContract یا supportContract
  const contract = selectedSupportContract || supportContract;

  const {
    control,
    formState: { errors },
    handleSubmit,
    reset,
  } = useForm<IForm>({
    defaultValues: {
      fromDate: contract?.startDate
        ? convertISOToDayValue(contract.startDate)
        : null,
      upToDate: contract?.endDate
        ? convertISOToDayValue(contract.endDate)
        : null,
      contract: contract
        ? {
          label: supportContract?.contractName,
          value: supportContract?.contractId,
        }
        : undefined,
      product: contract
        ? {
          label: contract.productName,
          value: contract.productId,
        }
        : undefined,
      description: contract?.description ?? "",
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
      if (!contract) return null;
      if (!selectedSupportContract?.customerId) {
        toast.error("شناسه مشتری یافت نشد");
        return null;
      }

      const { fromDate, upToDate } = values;
      if (!fromDate || !upToDate) return null;

      const startDate = moment(
        `${fromDate.year}/${fromDate.month}/${fromDate.day}`,
        "jYYYY/jM/jD"
      )
        .hour(12)
        .minute(0)
        .second(0)
        .utcOffset(4, false)
        .toISOString();

      const endDate = moment(
        `${upToDate.year}/${upToDate.month}/${upToDate.day}`,
        "jYYYY/jM/jD"
      )
        .hour(12)
        .minute(0)
        .second(0)
        .utcOffset(4, false)
        .toISOString();

      console.log("selectedSupportContract", selectedSupportContract.contractId)
      const { message } = await editSupportContract(
        {
          id: selectedSupportContract.id,
          contractId: values.contract.value,
          customerId: selectedSupportContract?.customerId,
          productId: values.product.value,
          endDate,
          startDate,
          description: values.description ?? "",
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

  if (!contract) return null;

  return (
    <DialogUI
      open
      title={`ویرایش قرارداد پشتیبانی ${contract?.contractName || ""}`}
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
                  label="نوع قرارداد"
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