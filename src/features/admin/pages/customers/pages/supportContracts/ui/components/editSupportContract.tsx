import moment from "jalali-moment";
import { useForm } from "react-hook-form";
import { z } from "zod";
import { useState } from "react";
import { useParams } from "react-router-dom";
import { zodResolver } from "@hookform/resolvers/zod";

import { useAbortableCall } from "@/shared/hooks/useAbortableCall";
import { getContracts } from "@/features/admin/pages/contracts/services";
import { getProducts } from "@/features/admin/pages/products/services";
import { editSupportContract } from "../../services";
import { convertISOToDayValue } from "@/shared/lib/helper/dateTimeHelper";

import toast from "@/shared/ui/toast";
import { DialogUI } from "@/shared/ui/dialogUI";
import { FormField } from "@/shared/ui/formField";
import { TextFieldUI } from "@/shared/ui/textFieldUI";
import { SubmitButtons } from "@/shared/ui/submitButtons";
import { AutocompleteCustom } from "@/shared/ui/autoCompleteUI";
import { DatePickerUI } from "@/shared/ui/datePickerUI";

import { useSupportContractsCtx } from "../context/hooks";

import { AddSupportContractSchema } from "../../schema";
import { ICustomAutoCompleteOptions } from "@/shared/ui/autoCompleteUI";
import { ISelectListParams } from "@/shared/constants/types";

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
      betweenDate: {
        from: selectedSupportContract
          ? convertISOToDayValue(selectedSupportContract.startDate)
          : null,
        to: selectedSupportContract
          ? convertISOToDayValue(selectedSupportContract.endDate)
          : null,
      },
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

  const [supportContractOptions, setSupportContractOptions] = useState<
    ICustomAutoCompleteOptions<string, number>[]
  >([]);
  const [productsOptions, setProductsOptions] = useState<
    ICustomAutoCompleteOptions<string, number>[]
  >([]);

  const handleClose = () => {
    reset();
    onClose();
  };

  const loadSupportContractOptions = async (
    params: ISelectListParams,
    signal?: AbortSignal
  ) => {
    // TODO: use the SelectList API
    const { data } = await getContracts(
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

    setSupportContractOptions((prev) =>
      params.PageNumber === 1 ? [...newOptions] : [...prev, ...newOptions]
    );

    return data;
  };
  const loadProductsOptions = async (
    params: ISelectListParams,
    signal?: AbortSignal
  ) => {
    // TODO: use the SelectList API
    const { data } = await getProducts(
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

      const { from, to } = values.betweenDate;
      if (!from || !to) return null;

      const startDate = moment(
        `${from.year}/${from.month}/${from.day}`,
        "jYYYY/jMM/jDD"
      ).format("YYYY-M-D");
      const endDate = moment(
        `${to.year}/${to.month}/${to.day}`,
        "jYYYY/jMM/jDD"
      ).format("YYYY-M-D");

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
            name="betweenDate"
            errors={errors}
            renderField={(field) => (
              <DatePickerUI
                {...field}
                fullWidth
                disabled={isPending}
                placeholder="بازه تاریخ"
                mode="range"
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
                <AutocompleteCustom
                  {...field}
                  disabled={isPending}
                  selectOption={supportContractOptions}
                  label="قرارداد"
                  onLoadMore={loadSupportContractOptions}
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
                <AutocompleteCustom
                  {...field}
                  disabled={isPending}
                  selectOption={productsOptions}
                  label="محصول"
                  onLoadMore={loadProductsOptions}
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
