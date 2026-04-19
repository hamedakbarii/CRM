// features/admin/pages/supportAndContracts/ui/components/addSupportContract.tsx
import { z } from "zod";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import moment from "jalali-moment";
import { useState, useEffect } from "react";

import { useAbortableCall } from "@/shared/hooks/useAbortableCall";
import { createSupportContract } from "@/shared/modules/supportContracts/services";
import {
  getContractSelectList,
  getProductsSelectList,
} from "@/shared/services";
import { getCustomers } from "@/shared/modules/customers/services";

import toast from "@/shared/ui/toast";
import { DialogUI } from "@/shared/ui/dialogUI";
import { FormField } from "@/shared/ui/formField";
import { TextFieldUI } from "@/shared/ui/textFieldUI";
import { SubmitButtons } from "@/shared/ui/submitButtons";
import { AutocompleteUI } from "@/shared/ui/autoCompleteUI";
import { DatePickerUI } from "@/shared/ui/datePicker";

import { useSupportContractsCtx } from "../context/hook";

import { AddSupportContractSchema } from "../../schema/addSupportContract";
import { IAutoCompleteUIOptions } from "@/shared/ui/autoCompleteUI";
import { ILoadMoreParams } from "@/shared/constants/types";

interface AddSupportContractProps {
  onClose: () => void;
}

type IForm = z.infer<typeof AddSupportContractSchema>;

export const AddSupportContractModal = ({ onClose }: AddSupportContractProps) => {
  const {
    states: { customerId: contextCustomerId },
    handlers: { getSupportContractsList },
  } = useSupportContractsCtx();

  const {
    control,
    formState: { errors },
    handleSubmit,
    reset,
    watch,
    setValue,
  } = useForm<IForm>({
    defaultValues: {
      fromDate: null,
      upToDate: null,
      contract: undefined,
      product: undefined,
      customer: contextCustomerId ? undefined : undefined,
      description: "",
    },
    resolver: zodResolver(AddSupportContractSchema),
  });

  const [contractOptions, setContractOptions] = useState<
    IAutoCompleteUIOptions<string, number>[]
  >([]);
  const [productsOptions, setProductsOptions] = useState<
    IAutoCompleteUIOptions<string, number>[]
  >([]);
  const [customerOptions, setCustomerOptions] = useState<
    { label: string; value: number }[]
  >([]);
  const [selectedCustomerId, setSelectedCustomerId] = useState<number | undefined>(contextCustomerId);

  const handleClose = () => {
    reset();
    onClose();
  };

  // بارگذاری لیست مشتریان
  const loadCustomersOptions = async (
    params: ILoadMoreParams,
    signal?: AbortSignal
  ) => {
    const { data } = await getCustomers(
      {
        Q: params.searchedValue,
        PageNumber: params.PageNumber,
        PageSize: params.PageSize,
      },
      { signal }
    );

    if (!data) {
      return {
        list: [],
        pagination: {
          totalCount: 0,
          pageNumber: params.PageNumber || 1,
          pageSize: params.PageSize || 10,
          totalPages: 1,
        },
      };
    }

    const newCustomerOptions = data.list.map((d) => ({
      label: d.displayName,
      value: d.customerId,
    }));

    setCustomerOptions((prev) =>
      params.PageNumber === 1
        ? [...newCustomerOptions]
        : [...prev, ...newCustomerOptions]
    );

    return {
      list: data.list,
      pagination: data.pagination || {
        totalCount: 0,
        pageNumber: params.PageNumber || 1,
        pageSize: params.PageSize || 10,
        totalPages: 1,
      },
    };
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

  // مقداردهی اولیه مشتری اگر از context آمده باشد
  useEffect(() => {
    if (contextCustomerId && !selectedCustomerId) {
      const initializeDefaultCustomer = async () => {
        try {
          const { data } = await getCustomers(
            {
              CustomerId: contextCustomerId,
              PageNumber: 1,
              PageSize: 1,
            },
            {}
          );

          if (data?.list && data.list.length > 0) {
            const customer = data.list[0];
            const customerOption = {
              label: customer.displayName,
              value: customer.customerId,
            };
            setValue("customer", customerOption);
            setSelectedCustomerId(contextCustomerId);
          }
        } catch (error) {
          console.error("Error fetching default customer:", error);
        }
      };

      initializeDefaultCustomer();
    }
  }, [contextCustomerId, selectedCustomerId, setValue]);

  // نظارت بر تغییر مشتری انتخاب شده
  const watchedCustomer = watch("customer");

  useEffect(() => {
    if (watchedCustomer && watchedCustomer.value) {
      const id = typeof watchedCustomer.value === "number"
        ? watchedCustomer.value
        : parseInt(watchedCustomer.value);

      if (id !== selectedCustomerId) {
        setSelectedCustomerId(id);
      }
    } else if (!contextCustomerId) {
      setSelectedCustomerId(undefined);
    }
  }, [watchedCustomer, contextCustomerId, selectedCustomerId]);

  const { isPending, onSubmit } = useAbortableCall(
    async (values: IForm, { signal }) => {
      // بررسی وجود مشتری
      const finalCustomerId = selectedCustomerId || contextCustomerId || values.customer?.value;
      
      if (!finalCustomerId) {
        toast.error("لطفاً مشتری را انتخاب کنید");
        return null;
      }

      const { fromDate, upToDate } = values;
      if (!fromDate || !upToDate) {
        toast.error("تاریخ شروع و پایان الزامی است");
        return null;
      }

      if (!values.contract?.value) {
        toast.error("لطفاً نوع قرارداد را انتخاب کنید");
        return null;
      }

      if (!values.product?.value) {
        toast.error("لطفاً محصول را انتخاب کنید");
        return null;
      }

      // اعتبارسنجی تاریخ
      const startDateMoment = moment(
        `${fromDate.year}/${fromDate.month}/${fromDate.day}`,
        "jYYYY/jMM/jDD"
      );
      const endDateMoment = moment(
        `${upToDate.year}/${upToDate.month}/${upToDate.day}`,
        "jYYYY/jMM/jDD"
      );

      if (!startDateMoment.isValid() || !endDateMoment.isValid()) {
        toast.error("تاریخ وارد شده معتبر نیست");
        return null;
      }

      if (startDateMoment.isAfter(endDateMoment)) {
        toast.error("تاریخ شروع باید قبل از تاریخ پایان باشد");
        return null;
      }

      const startDate = startDateMoment.toISOString();
      const endDate = endDateMoment.toISOString();

      const createData = {
        contractId: values.contract.value,
        customerId: finalCustomerId,
        productId: values.product.value,
        startDate: startDate,
        endDate: endDate,
        description: values.description || "",
        isActive: true,
        status: true,
      };

      console.log("Sending create data:", createData);

      const result = await createSupportContract(createData, { signal });
      if (!result) return null;
      
      return result.message;
    },
    (message) => {
      if (message) toast.success(message);
      getSupportContractsList({ reset: true });
      handleClose();
    },
    (error) => {
      console.error("ERROR_IN_ADDING_SUPPORT_CONTRACT_FORM", error);
      toast.error("خطا در ایجاد قرارداد");
    }
  );

  return (
    <DialogUI
      open
      title="افزودن قرارداد پشتیبانی جدید"
      onClose={handleClose}
      contentClassName="!pb-12 !pt-4"
      maxWidth="md"
    >
      <form onSubmit={handleSubmit(onSubmit)} className="min-h-110 space-y-3">
        {/* انتخاب مشتری - فقط در صورتی که از context نیامده باشد نمایش داده شود */}
        {!contextCustomerId && (
          <div className="!space-y-1">
            <FormField
              control={control}
              name="customer"
              errors={errors}
              renderField={(field) => (
                <AutocompleteUI
                  {...field}
                  disabled={isPending}
                  value={field.value ?? null}
                  label="انتخاب مشتری"
                  selectOption={customerOptions}
                  onLoadMore={loadCustomersOptions}
                  required
                />
              )}
            />
          </div>
        )}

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
                placeholder="توضیحات قرارداد را وارد کنید..."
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