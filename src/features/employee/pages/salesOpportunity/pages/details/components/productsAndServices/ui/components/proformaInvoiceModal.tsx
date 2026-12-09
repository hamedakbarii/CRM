import { DialogUI } from "@/shared/ui/dialogUI";
import { SubmitButtons } from "@/shared/ui/submitButtons";
import {
  createProformaFactor,
  getAccountingParty,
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
import { getShippingTypes } from "@/features/employee/pages/salesOpportunity/services";
import toast from "react-hot-toast";
import { useSalesOpportunityCtx } from "@/features/employee/pages/salesOpportunity/ui/context/hooks";
import { DatePickerUI } from "@/shared/ui/datePicker";
import { DayValue, utils } from "@hassanmojab/react-modern-calendar-datepicker";
import moment from "jalali-moment";
import { IProformaFactor } from "../../services/types";
import { useParams } from "react-router-dom";
import { ICONS } from "@/shared/constants/icons";
import { ButtonUI } from "@/shared/ui/buttonUI";
import AddAccountingPartyModal from "./addAccountingPartyModal";
import { useProductsAndServicesOpportunityCtx } from "../context/hooks";

interface ISelectedProduct {
  id?: number | string;
  materialId?: number | string;
  serviceDetailId?: number | string;
  stuffId?: number | string;
  salePrice?: number | string;
  amount?: number | string;
  unitPrice?: number | string;
  quantity?: number | string;
  count?: number | string;
  discount?: number | string;
  description?: string;
  materialName?: string;
  stuffName?: string;
  label?: string;
  valueAddedPercent?: number | string;
  discountPercent?: number | string;
}

interface IProformaFormValues {
  description: string;
  paymentMethod: number | null;
  settlementType: number | null;
  shippingType: number | null;
  termsAndConditions: string;
  expireDate: DayValue;
  accountingPersonId?: { value: number; label: string };
}

export default function ProformaInvoiceModal({
  products,
  onClose,
  fetchData,
}: {
  products?: ISelectedProduct[];
  onClose: () => void;
  fetchData: () => void;
}) {
  const {
    actions: { setProformaInvoiceFile, setProformaInvoiceId },
  } = useProductsAndServicesOpportunityCtx();

  const [paymentMethodOptions, setPaymentMethodOptions] = useState<
    IAutoCompleteUIOptions<string, number>[]
  >([]);
  const [settlementTypeOptions, setSettlementTypeOptions] = useState<
    IAutoCompleteUIOptions<string, number>[]
  >([]);
  const [shippingTypeOptions, setShippingTypeOptions] = useState<
    IAutoCompleteUIOptions<string, number>[]
  >([]);
  const [accountingPartyOptions, setAccountingPartyOptions] = useState<
    IAutoCompleteUIOptions<string, number>[]
  >([]);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const [isShowAddAccountingPartyModal, setIsShowAddAccountingPartyModal] =
    useState(false);

  const {
    actions: { setProformaInvoicePreview },
  } = useSalesOpportunityCtx();

  const today = utils("fa").getToday();
  const params = useParams();
  const opportunityId = Number(params?.id);

  const {
    handleSubmit,
    control,
    setValue,
    getValues,
    formState: { errors },
  } = useForm<IProformaFormValues>({
    defaultValues: {
      description: "",
      paymentMethod: null,
      settlementType: null,
      shippingType: null,
      termsAndConditions: "",
      expireDate: today,
      accountingPersonId: undefined,
    },
  });

  const onsubmit = async (values: IProformaFormValues) => {
    if (!products?.length) {
      toast.error("ابتدا حداقل یک محصول یا خدمت انتخاب کنید");
      return;
    }

    if (!values.accountingPersonId?.value) {
      toast.error("لطفا طرف حساب را انتخاب کنید");
      return;
    }

    const payload: IProformaFactor = {
      accountingPersonId: values.accountingPersonId.value,
      description: values?.description,
      termsAndConditions: values?.termsAndConditions,
      settlementType: values?.settlementType ?? 0,
      paymentMethod: values?.paymentMethod ?? 0,
      shippingType: values?.shippingType ?? 0,
      expireDate: values?.expireDate
        ? moment
            .from(
              `${values.expireDate.year}/${values.expireDate.month}/${values.expireDate.day}`,
              "fa",
              "YYYY/M/D",
            )
            .toISOString()
        : "",
    };
    setIsSubmitting(true);
    try {
      const res = await createProformaFactor(payload, opportunityId);
      const invoicePreview = res?.data;

      toast.success(res?.message);

      setProformaInvoicePreview({
        id: Number(invoicePreview.id),
        data: invoicePreview.data,
      });

      setProformaInvoiceFile(invoicePreview.data ?? "");
      if (invoicePreview?.id) {
        setProformaInvoiceId(Number(invoicePreview.id));
      }
      fetchData();
      onClose();
    } finally {
      setIsSubmitting(false);
    }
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

  const loadShippingTypeSelectList = async (params?: {
    searchedValue?: string;
    PageNumber?: number;
    PageSize?: number;
  }) => {
    const response = await getShippingTypes();
    const data = Array.isArray(response)
      ? response
      : (response?.data?.list ?? response?.list ?? response?.data ?? []);

    const newOptions = data.map((i: any) => ({
      label: i.title ?? i.name ?? i.label,
      value: i.id ?? i.value,
    }));

    setShippingTypeOptions((prev) =>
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

  const loadAccountingPartySelectList = async (params?: {
    searchedValue?: string;
    PageNumber?: number;
    PageSize?: number;
  }) => {
    const response = await getAccountingParty();
    const data = Array.isArray(response)
      ? response
      : (response?.data?.list ?? response?.list ?? response?.data ?? []);

    const newOptions = data.map((i: any) => ({
      label: i.displayName,
      value: i.id,
    }));

    const mergedOptions =
      params?.PageNumber && params.PageNumber > 1
        ? [...accountingPartyOptions, ...newOptions]
        : newOptions;

    setAccountingPartyOptions(mergedOptions);

    // انتخاب پیش‌فرض اولین طرف حساب در بارگذاری اولیه، اگر کاربر هنوز انتخابی نکرده باشد
    if (!params?.PageNumber || params.PageNumber === 1) {
      const currentValue = getValues("accountingPersonId");
      if (!currentValue?.value && mergedOptions.length > 0) {
        setValue("accountingPersonId", mergedOptions[0], {
          shouldDirty: false,
          shouldTouch: false,
          shouldValidate: true,
        });
      }
    }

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
    <DialogUI open title="ثبت پیش فاکتور" onClose={onClose} maxWidth="md">
      <form
        onSubmit={handleSubmit(onsubmit)}
        className="grid grid-cols-2 gap-3"
      >
        <div className="w-full col-span-2 flex justify-center items-center gap-2">
          <FormField
            control={control}
            errors={errors}
            name="accountingPersonId"
            renderField={(field) => (
              <AutocompleteUI
                {...field}
                fullWidth
                required
                selectOption={accountingPartyOptions}
                label={"طرف حساب"}
                onLoadMore={loadAccountingPartySelectList}
                value={
                  accountingPartyOptions.find(
                    (opt) => opt.value === field.value?.value,
                  ) ||
                  field.value ||
                  null
                }
                onChange={(o) => field.onChange(o ?? undefined)}
              />
            )}
          />

          <ButtonUI
            className="!min-w-fit !p-1.5 !bg-transparent disabled:!bg-gray-300/50 opacity-60 hover:opacity-100 !border !border-gray-300 !shadow-sm"
            onClick={() => setIsShowAddAccountingPartyModal(true)}
          >
            <ICONS.Add className="text-primary-dark" />
          </ButtonUI>
        </div>

        <div>
          <FormField
            control={control}
            errors={errors}
            name="paymentMethod"
            renderField={(field) => (
              <AutocompleteUI
                {...field}
                selectOption={paymentMethodOptions}
                label={"روش پرداخت"}
                value={
                  paymentMethodOptions.find((opt) => opt.value === field.value) ??
                  null
                }
                onChange={(o) => field.onChange(o ? o.value : null)}
                onLoadMore={loadPaymentMethodSelectList}
              />
            )}
          />
        </div>

        <div>
          <FormField
            control={control}
            errors={errors}
            name="settlementType"
            renderField={(field) => (
              <AutocompleteUI
                {...field}
                selectOption={settlementTypeOptions}
                label={"روش تسویه"}
                onLoadMore={loadSettlementTypeSelectList}
                value={
                  settlementTypeOptions.find((opt) => opt.value === field.value) ??
                  null
                }
                onChange={(o) => field.onChange(o ? o.value : null)}
              />
            )}
          />
        </div>

        <div>
          <FormField
            control={control}
            errors={errors}
            name="shippingType"
            renderField={(field) => (
              <AutocompleteUI
                {...field}
                selectOption={shippingTypeOptions}
                label={"روش ارسال"}
                onLoadMore={loadShippingTypeSelectList}
                value={
                  shippingTypeOptions.find((opt) => opt.value === field.value) ??
                  null
                }
                onChange={(o) => field.onChange(o ? o.value : null)}
              />
            )}
          />
        </div>

        <div>
          <FormField
            control={control}
            name="expireDate"
            errors={errors}
            renderField={(field) => (
              <DatePickerUI
                {...field}
                fullWidth
                // disabled={isPending}
                label="تاریخ اعتبار"
                mode="single"
                required
              />
            )}
          />
        </div>

        <div className="col-span-2">
          <FormField
            control={control}
            errors={errors}
            name="termsAndConditions"
            renderField={(field) => (
              <TextAreaUI
                {...field}
                multiline
                label={"شرایط و ضوابط"}
                minRows={5}
              />
            )}
          />
        </div>

        <div className="col-span-2">
          <FormField
            control={control}
            errors={errors}
            name="description"
            renderField={(field) => (
              <TextAreaUI {...field} multiline label={"توضیحات"} minRows={6} />
            )}
          />
        </div>

        <div className="col-span-2 flex justify-end gap-2 mt-4">
          <SubmitButtons loading={isSubmitting} onCancel={onClose} />
        </div>
      </form>

      {isShowAddAccountingPartyModal && (
        <AddAccountingPartyModal
          onClose={() => {
            setIsShowAddAccountingPartyModal(false);
            void loadAccountingPartySelectList({ PageNumber: 1, PageSize: 10 });
          }}
        />
      )}
    </DialogUI>
  );
}
