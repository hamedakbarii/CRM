// shared/modules/supportContracts/components/SupportContractsSidebar.tsx
import { useState } from "react";
import { SidebarFilter } from "@/shared/modules/sidebarFilter";
import { TextFieldUI } from "@/shared/ui/textFieldUI";
import { DatePickerUI } from "@/shared/ui/datePicker";
import { AutocompleteUI } from "@/shared/ui/autoCompleteUI";

import { DayRange } from "@hassanmojab/react-modern-calendar-datepicker";
import { useSupportContractsCtx } from "../context/hook";
import { getCustomersSelectList } from "@/shared/services";
import { getProductsSelectList } from "@/shared/services";
import { ILoadMoreParams } from "@/shared/constants/types";
import { IAutoCompleteUIOptions } from "@/shared/ui/autoCompleteUI";

// تبدیل تاریخ به فرمت string برای API (در صورت نیاز)
// const convertDateToString = (date: DayValue): string | undefined => {
//   if (!date) return undefined;
//   const day = date as Day;
//   return `${day.year}-${String(day.month).padStart(2, '0')}-${String(day.day).padStart(2, '0')}`;
// };

// آپشن‌های وضعیت فعال/غیرفعال
const activeStatusOptions = [
  { label: "همه", value: "all" as const },
  { label: "فعال", value: true },
  { label: "غیرفعال", value: false },
];

// آپشن‌های وضعیت قرارداد
const contractStatusOptions = [
  { label: "همه", value: "all" as const },
  { label: "فعال", value: true },
  { label: "منقضی", value: false },
];

// آپشن‌های مرتب‌سازی
const orderByOptions = [
  { label: "تاریخ شروع", value: "StartDate" },
  { label: "تاریخ پایان", value: "EndDate" },
  { label: "نام قرارداد", value: "ContractName" },
  { label: "نام مشتری", value: "CustomerName" },
  { label: "نام محصول", value: "ProductName" },
  { label: "تاریخ ایجاد", value: "CreatedAt" },
];

const orderTypeOptions = [
  { label: "صعودی", value: "asc" },
  { label: "نزولی", value: "desc" },
];

export const Sidebar = () => {
  const {
    states: {
      isLoading,
      name,
      customerId,
      productId,
      contractName,
      dueDateRange, // فقط dueDateRange در کانتکست وجود دارد
      isActive,
      status,
      orderBy,
      orderType,
    },
    actions: {
      setName,
      setCustomerId,
      setProductId,
      setContractName,
      setDueDateRange, // فقط setDueDateRange در کانتکست وجود دارد
      setIsActive,
      setStatus,
      setOrderBy,
      setOrderType,
    },
    handlers: { getSupportContractsList },
  } = useSupportContractsCtx();

  const [customerOptions, setCustomerOptions] = useState<IAutoCompleteUIOptions<string, number>[]>([]);
  const [productOptions, setProductOptions] = useState<IAutoCompleteUIOptions<string, number>[]>([]);

  // بارگذاری آپشن‌های مشتریان
  const loadCustomerOptions = async (params: ILoadMoreParams, signal?: AbortSignal) => {
    const { data } = await getCustomersSelectList(
      {
        Q: params.searchedValue,
        PageNumber: params.PageNumber,
        PageSize: params.PageSize,
      },
      { signal }
    );
    if (!data) return;

    const newOptions = data.list.map((customer) => ({
      label: customer.name,
      value: customer.id,
    }));

    setCustomerOptions((prev) =>
      params.PageNumber === 1 ? [...newOptions] : [...prev, ...newOptions]
    );

    return data;
  };

  // بارگذاری آپشن‌های محصولات
  const loadProductOptions = async (params: ILoadMoreParams, signal?: AbortSignal) => {
    const { data } = await getProductsSelectList(
      {
        Q: params.searchedValue,
        PageNumber: params.PageNumber,
        PageSize: params.PageSize,
      },
      { signal }
    );
    if (!data) return;

    const newOptions = data.list.map((product) => ({
      label: product.name,
      value: product.id,
    }));

    setProductOptions((prev) =>
      params.PageNumber === 1 ? [...newOptions] : [...prev, ...newOptions]
    );

    return data;
  };

  const handleSearch = () => {
    getSupportContractsList({});
  };

  // تبدیل isActive به مقدار مناسب برای نمایش
  const getActiveStatusValue = () => {
    if (isActive === undefined) return activeStatusOptions[0];
    return activeStatusOptions.find((opt) => opt.value === isActive) || activeStatusOptions[0];
  };

  // تبدیل status به مقدار مناسب برای نمایش
  const getContractStatusValue = () => {
    if (status === undefined) return contractStatusOptions[0];
    return contractStatusOptions.find((opt) => opt.value === status) || contractStatusOptions[0];
  };

  return (
    <SidebarFilter onSearch={handleSearch}>
      <TextFieldUI
        disabled={isLoading}
        label="جستجوی عمومی"
        placeholder="نام قرارداد، نام مشتری، ..."
        value={name}
        onChange={setName}
      />

      <TextFieldUI
        disabled={isLoading}
        label="نام قرارداد"
        value={contractName}
        onChange={setContractName}
      />

      <AutocompleteUI
        disabled={isLoading}
        label="مشتری"
        selectOption={customerOptions}
        value={customerOptions.find((opt) => opt.value === customerId) || null}
        onChange={(option) => setCustomerId(option ? option.value : undefined)}
        onLoadMore={loadCustomerOptions}
        placeholder="انتخاب مشتری..."
      />

      <AutocompleteUI
        disabled={isLoading}
        label="محصول"
        selectOption={productOptions}
        value={productOptions.find((opt) => opt.value === productId) || null}
        onChange={(option) => setProductId(option ? option.value : undefined)}
        onLoadMore={loadProductOptions}
        placeholder="انتخاب محصول..."
      />

      {/* فقط یک DatePickerUI برای بازه تاریخ قرارداد */}
      <DatePickerUI
        fullWidth
        disabled={isLoading}
        mode="range"
        label="بازه تاریخ قرارداد"
        value={dueDateRange}
        onChange={(v) => setDueDateRange(v as DayRange)}
      />

      <AutocompleteUI
        disabled={isLoading}
        label="وضعیت فعال"
        selectOption={activeStatusOptions}
        value={getActiveStatusValue()}
        onChange={(option) => {
          if (!option) return;
          if (option.value === "all") {
            setIsActive(undefined);
          } else {
            setIsActive(option.value as boolean);
          }
        }}
      />

      <AutocompleteUI
        disabled={isLoading}
        label="وضعیت قرارداد"
        selectOption={contractStatusOptions}
        value={getContractStatusValue()}
        onChange={(option) => {
          if (!option) return;
          if (option.value === "all") {
            setStatus(undefined);
          } else {
            setStatus(option.value as boolean);
          }
        }}
      />

      <AutocompleteUI
        disabled={isLoading}
        label="مرتب‌سازی بر اساس"
        selectOption={orderByOptions}
        value={orderByOptions.find((opt) => opt.value === orderBy) || null}
        onChange={(option) => setOrderBy(option ? option.value as string : undefined)}
      />

      <AutocompleteUI
        disabled={isLoading}
        label="ترتیب مرتب‌سازی"
        selectOption={orderTypeOptions}
        value={orderTypeOptions.find((opt) => opt.value === orderType) || null}
        onChange={(option) => setOrderType(option ? (option.value as 'asc' | 'desc') : undefined)}
      />
    </SidebarFilter>
  );
};