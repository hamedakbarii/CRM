import { useState } from "react";
import { useSalesProspectCtx } from "../context/hooks";
import {
  getCreateProspectReason,
  getSalesProspectRanksSelectList,
  getSalesProspectSourceSelectList,
  getSalesProspectStatusSelectList,
} from "../../services";
import {
  getEmployeeSelectList,
  getIranCitySelectList,
  getPositionsInOrganization,
  getProductsSelectList,
} from "@/shared/services";
import { ILoadMoreParams } from "@/shared/constants/types";
import {
  AutocompleteUI,
  IAutoCompleteUIOptions,
} from "@/shared/ui/autoCompleteUI";
import { SidebarFilter } from "@/shared/modules/sidebarFilter";
import { TextFieldUI } from "@/shared/ui/textFieldUI";
import { DatePickerUI } from "@/shared/ui/datePicker";
import { DayValue } from "@hassanmojab/react-modern-calendar-datepicker";
import { ISalesProspectSearchFilters } from "../context/interface";

type IOption = IAutoCompleteUIOptions<string, number>;
type IBooleanOption = IAutoCompleteUIOptions<string, boolean>;

const convertedOptions: IBooleanOption[] = [
  { label: "تبدیل‌شده", value: true },
  { label: "تبدیل‌نشده", value: false },
];

export default function Sidebar() {
  const {
    states: { isLoading, searchFilters },
    actions: { setSearchFilters },
    handlers: { getSalesProspectList },
  } = useSalesProspectCtx();

  const [productOptions, setProductOptions] = useState<IOption[]>([]);
  const [positionOptions, setPositionOptions] = useState<IOption[]>([]);
  const [sourceOptions, setSourceOptions] = useState<IOption[]>([]);
  const [statusOptions, setStatusOptions] = useState<IOption[]>([]);
  const [createReasonOptions, setCreateReasonOptions] = useState<IOption[]>([]);
  const [rankOptions, setRankOptions] = useState<IOption[]>([]);
  const [employeeOptions, setEmployeeOptions] = useState<IOption[]>([]);
  const [cityOptions, setCityOptions] = useState<IOption[]>([]);

  const updateFilter = <K extends keyof ISalesProspectSearchFilters>(
    key: K,
    value: ISalesProspectSearchFilters[K],
  ) => {
    setSearchFilters((current) => ({ ...current, [key]: value }));
  };

  const loadProductOptions = async (
    params: ILoadMoreParams,
    signal?: AbortSignal,
  ) => {
    const { data } = await getProductsSelectList(
      {
        Q: params.searchedValue,
        PageNumber: params.PageNumber,
        PageSize: params.PageSize,
      },
      { signal },
    );
    if (!data) return;

    const options = data.list.map((item) => ({
      label: item.name,
      value: item.id,
    }));
    setProductOptions((current) =>
      params.PageNumber === 1 ? options : [...current, ...options],
    );
    return data;
  };

  const loadPositionOptions = async (
    _params: ILoadMoreParams,
    signal?: AbortSignal,
  ) => {
    const { data } = await getPositionsInOrganization({ signal });
    if (!data) return;

    const options = data.map((item: { key: number; label: string }) => ({
      label: item.label,
      value: item.key,
    }));
    setPositionOptions(options);
    return data;
  };

  const loadSourceOptions = async (
    params: ILoadMoreParams,
    signal?: AbortSignal,
  ) => {
    const { data } = await getSalesProspectSourceSelectList(
      {
        Q: params.searchedValue,
        PageNumber: params.PageNumber,
        PageSize: params.PageSize,
      },
      { signal },
    );
    if (!data) return;

    const options = data.map((item: { key: number; label: string }) => ({
      label: item.label,
      value: item.key,
    }));
    setSourceOptions((current) =>
      params.PageNumber === 1 ? options : [...current, ...options],
    );
    return data;
  };

  const loadStatusOptions = async (
    params: ILoadMoreParams,
    signal?: AbortSignal,
  ) => {
    const { data } = await getSalesProspectStatusSelectList(
      {
        Q: params.searchedValue,
        PageNumber: params.PageNumber,
        PageSize: params.PageSize,
      },
      { signal },
    );
    if (!data) return;

    const options = data.map((item: { key: number; label: string }) => ({
      label: item.label,
      value: item.key,
    }));
    setStatusOptions((current) =>
      params.PageNumber === 1 ? options : [...current, ...options],
    );
    return data;
  };

  const loadCreateReasonOptions = async (
    params: ILoadMoreParams,
    signal?: AbortSignal,
  ) => {
    const { data } = await getCreateProspectReason(
      {
        Q: params.searchedValue,
        PageNumber: params.PageNumber,
        PageSize: params.PageSize,
      },
      { signal },
    );
    if (!data) return;

    const options = data.map((item: { key: number; label: string }) => ({
      label: item.label,
      value: item.key,
    }));
    setCreateReasonOptions((current) =>
      params.PageNumber === 1 ? options : [...current, ...options],
    );
    return data;
  };

  const loadRankOptions = async (
    params: ILoadMoreParams,
    signal?: AbortSignal,
  ) => {
    const { data } = await getSalesProspectRanksSelectList(
      {
        Q: params.searchedValue,
        PageNumber: params.PageNumber,
        PageSize: params.PageSize,
      },
      { signal },
    );
    if (!data) return;

    const options = data.map((item: { key: number; label: string }) => ({
      label: item.label,
      value: item.key,
    }));
    setRankOptions((current) =>
      params.PageNumber === 1 ? options : [...current, ...options],
    );
    return data;
  };

  const loadEmployeeOptions = async (
    params: ILoadMoreParams,
    signal?: AbortSignal,
  ) => {
    const { data } = await getEmployeeSelectList(
      {
        Q: params.searchedValue,
        PageNumber: params.PageNumber,
        PageSize: params.PageSize,
      },
      { signal },
    );
    if (!data) return;

    const options = data.list.map((item) => ({
      label: item.employeeName,
      value: item.employeeId,
    }));
    setEmployeeOptions((current) =>
      params.PageNumber === 1 ? options : [...current, ...options],
    );
    return data;
  };

  const loadCityOptions = async (
    params: ILoadMoreParams,
    signal?: AbortSignal,
  ) => {
    const { data } = await getIranCitySelectList(
      {
        Q: params.searchedValue,
        PageNumber: params.PageNumber,
        PageSize: params.PageSize,
      },
      { signal },
    );
    if (!data) return;

    const options = data.list.map((item) => ({
      label: item.name,
      value: item.id,
    }));
    setCityOptions((current) =>
      params.PageNumber === 1 ? options : [...current, ...options],
    );
    return data;
  };

  const selectedOption = <V extends number | string | boolean>(
    options: IAutoCompleteUIOptions<string, V>[],
    value: V | null,
  ) => options.find((option) => option.value === value) ?? null;

  return (
    <SidebarFilter
      disabled={isLoading}
      onSearch={() => getSalesProspectList({ reset: true })}
      onRemoveFilters={() =>
        getSalesProspectList({ reset: true, clearFilters: true })
      }
    >
      <TextFieldUI
        disabled={isLoading}
        label="عنوان"
        value={searchFilters.Title}
        onChange={(value) => updateFilter("Title", value)}
      />
      <TextFieldUI
        disabled={isLoading}
        label="نام کامل"
        value={searchFilters.TargetFullName}
        onChange={(value) => updateFilter("TargetFullName", value)}
      />
      <AutocompleteUI
        disabled={isLoading}
        label="محصول"
        selectOption={productOptions}
        value={selectedOption(productOptions, searchFilters.ProductId)}
        onChange={(option) => updateFilter("ProductId", option?.value ?? null)}
        onLoadMore={loadProductOptions}
      />
      <AutocompleteUI
        disabled={isLoading}
        label="سمت در سازمان"
        selectOption={positionOptions}
        value={selectedOption(
          positionOptions,
          searchFilters.PositionInOrganization,
        )}
        onChange={(option) =>
          updateFilter("PositionInOrganization", option?.value ?? null)
        }
        onLoadMore={loadPositionOptions}
      />
      <TextFieldUI
        disabled={isLoading}
        label="شماره همراه"
        value={searchFilters.CellPhoneNumber}
        onChange={(value) => updateFilter("CellPhoneNumber", value)}
      />
      <TextFieldUI
        disabled={isLoading}
        label="شماره تلفن"
        value={searchFilters.TelephoneNumber}
        onChange={(value) => updateFilter("TelephoneNumber", value)}
      />
      <AutocompleteUI
        disabled={isLoading}
        label="منبع"
        selectOption={sourceOptions}
        value={selectedOption(sourceOptions, searchFilters.Source)}
        onChange={(option) => updateFilter("Source", option?.value ?? null)}
        onLoadMore={loadSourceOptions}
      />
      <AutocompleteUI
        disabled={isLoading}
        label="وضعیت سرنخ"
        selectOption={statusOptions}
        value={selectedOption(
          statusOptions,
          searchFilters.SalesProspectsStatus,
        )}
        onChange={(option) =>
          updateFilter("SalesProspectsStatus", option?.value ?? null)
        }
        onLoadMore={loadStatusOptions}
      />
      <AutocompleteUI
        disabled={isLoading}
        label="علت ایجاد"
        selectOption={createReasonOptions}
        value={selectedOption(
          createReasonOptions,
          searchFilters.SalesProspectCreateReason,
        )}
        onChange={(option) =>
          updateFilter("SalesProspectCreateReason", option?.value ?? null)
        }
        onLoadMore={loadCreateReasonOptions}
      />
      <AutocompleteUI
        disabled={isLoading}
        label="رتبه"
        selectOption={rankOptions}
        value={selectedOption(rankOptions, searchFilters.Rank)}
        onChange={(option) => updateFilter("Rank", option?.value ?? null)}
        onLoadMore={loadRankOptions}
      />
      <AutocompleteUI
        disabled={isLoading}
        label="کارمند"
        selectOption={employeeOptions}
        value={selectedOption(employeeOptions, searchFilters.EmployeeId)}
        onChange={(option) => updateFilter("EmployeeId", option?.value ?? null)}
        onLoadMore={loadEmployeeOptions}
      />
      <AutocompleteUI
        disabled={isLoading}
        label="شهر"
        selectOption={cityOptions}
        value={selectedOption(cityOptions, searchFilters.IranCityId)}
        onChange={(option) => updateFilter("IranCityId", option?.value ?? null)}
        onLoadMore={loadCityOptions}
      />
      <TextFieldUI
        disabled={isLoading}
        label="شرکت هدف"
        value={searchFilters.TargetCompany}
        onChange={(value) => updateFilter("TargetCompany", value)}
      />
      <TextFieldUI
        disabled={isLoading}
        label="نام بازاریاب"
        value={searchFilters.MarketerName}
        onChange={(value) => updateFilter("MarketerName", value)}
      />
      <AutocompleteUI
        disabled={isLoading}
        label="وضعیت تبدیل"
        selectOption={convertedOptions}
        value={selectedOption(convertedOptions, searchFilters.Converted)}
        onChange={(option) => updateFilter("Converted", option?.value ?? null)}
      />
      <DatePickerUI
        fullWidth
        disabled={isLoading}
        mode="single"
        label="از تاریخ"
        value={searchFilters.FromDate}
        onChange={(value) => updateFilter("FromDate", value as DayValue)}
      />
      <DatePickerUI
        fullWidth
        disabled={isLoading}
        mode="single"
        label="تا تاریخ"
        value={searchFilters.ToDate}
        onChange={(value) => updateFilter("ToDate", value as DayValue)}
      />
    </SidebarFilter>
  );
}
