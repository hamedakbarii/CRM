/* eslint-disable react-hooks/set-state-in-effect */
import { DialogUI } from "@/shared/ui/dialogUI";
import { SubmitButtons } from "@/shared/ui/submitButtons";
import {
  createProformaFactor,
  getPaymentMethods,
  getSettlementTypes,
} from "../../services";
import { useForm } from "react-hook-form";
import { useState } from "react";
import { FormField } from "@/shared/ui/formField";
import { TextAreaUI } from "@/shared/ui/textAreaUI";
import {
  AutocompleteUI,
  IAutoCompleteUIOptions,
} from "@/shared/ui/autoCompleteUI";

export default function ProformaInvoiceModal({
  products,
  onClose,
}: {
  products?: any[];
  onClose: () => void;
}) {
  void products;

  const [paymentMethodOptions, setPaymentMethodOptions] = useState<
    IAutoCompleteUIOptions<string, number>[]
  >([]);
  const [settlementTypeOptions, setSettlementTypeOptions] = useState<
    IAutoCompleteUIOptions<string, number>[]
  >([]);

  const {
    handleSubmit,
    control,
    formState: { errors },
  } = useForm({
    defaultValues: {
      description: "",
      paymentMethod: null,
      settlmentType: null,
    },
  });

  const onsubmit = async (values: any) => {
    const payload: any = {
      customerUserId: 0,
      description: values?.description ?? "",
      settlementType: 0,
      paymentMethod: 0,
      proformaInvoiceDetails: [
        {
          id: 0,
          unitPrice: 0,
          count: 0,
          valueAddedPrecent: 0,
          discount: 0,
          description: "string",
        },
      ],
    };
    await createProformaFactor(payload);
  };

  const loadPaymentMethodSelectList = async (params?: {
    searchedValue?: string;
    PageNumber?: number;
    PageSize?: number;
  }) => {
    const response = await getPaymentMethods();
    const data = Array.isArray(response)
      ? response
      : (response?.data?.list ?? response?.list ?? response?.data ?? []);

    const newOptions = data.map((i: any) => ({
      label: i.title ?? i.name ?? i.label,
      value: i.id ?? i.value,
    }));

    setPaymentMethodOptions((prev) =>
      params?.PageNumber && params.PageNumber > 1
        ? [...prev, ...newOptions]
        : newOptions,
    );

    return {
      list: newOptions,
      pagination: response?.pagination ?? {
        totalCount: newOptions.length,
        totalPages: 1,
        pageNumber: params?.PageNumber ?? 1,
        pageSize: params?.PageSize ?? newOptions.length,
      },
    };
  };

  const loadSettlementTypeSelectList = async (params?: {
    searchedValue?: string;
    PageNumber?: number;
    PageSize?: number;
  }) => {
    const response = await getSettlementTypes();
    const data = Array.isArray(response)
      ? response
      : (response?.data?.list ?? response?.list ?? response?.data ?? []);

    const newOptions = data.map((i: any) => ({
      label: i.title ?? i.name ?? i.label,
      value: i.id ?? i.value,
    }));

    setSettlementTypeOptions((prev) =>
      params?.PageNumber && params.PageNumber > 1
        ? [...prev, ...newOptions]
        : newOptions,
    );

    return {
      list: newOptions,
      pagination: response?.pagination ?? {
        totalCount: newOptions.length,
        totalPages: 1,
        pageNumber: params?.PageNumber ?? 1,
        pageSize: params?.PageSize ?? newOptions.length,
      },
    };
  };

  return (
    <DialogUI open title="ثبت پیش فاکتور" onClose={onClose}>
      <form onSubmit={handleSubmit(onsubmit)} className="grid gap-3">
        <div>
          <FormField
            control={control}
            errors={errors}
            name="paymentMethod"
            renderField={() => (
              <AutocompleteUI
                selectOption={paymentMethodOptions}
                label={"روش پرداخت"}
                value={paymentMethodOptions.find((opt) => opt.value) || null}
                onLoadMore={loadPaymentMethodSelectList}
              />
            )}
          />
        </div>

        <div>
          <FormField
            control={control}
            errors={errors}
            name="settlmentType"
            renderField={() => (
              <AutocompleteUI
                selectOption={settlementTypeOptions}
                label={"روش تسویه"}
                onLoadMore={loadSettlementTypeSelectList}
                value={settlementTypeOptions.find((opt) => opt.value) || null}
              />
            )}
          />
        </div>

        <div>
          <FormField
            control={control}
            errors={errors}
            name="description"
            renderField={() => (
              <TextAreaUI multiline label={"توضیحات"} minRows={8} />
            )}
          />
        </div>

        <SubmitButtons onCancel={onClose} />
      </form>
    </DialogUI>
  );
}
