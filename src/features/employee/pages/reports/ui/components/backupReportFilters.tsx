import { useRef, useState } from "react";

import { MenuItem } from "@mui/material";
import type { DayRange } from "@hassanmojab/react-modern-calendar-datepicker";

import {
  getEmployeeSelectList,
  getProductsSelectList,
  getUsersSelectList,
} from "@/shared/services";
import type { ILoadMoreParams } from "@/shared/constants/types";
import { ICONS } from "@/shared/constants/icons";
import { AutocompleteUI } from "@/shared/ui/autoCompleteUI";
import type { IAutoCompleteUIOptions } from "@/shared/ui/autoCompleteUI";
import { ButtonUI } from "@/shared/ui/buttonUI";
import { DatePickerUI } from "@/shared/ui/datePicker";
import { SelectFieldUI } from "@/shared/ui/selectFieldUI";

import type {
  IEnumOption,
  IReportEnumCatalog,
  IReportFilters,
} from "../utils/reportUtils";

interface BackupReportFiltersProps {
  filters: IReportFilters;
  catalog: IReportEnumCatalog;
  disabled?: boolean;
  onChange: (next: IReportFilters) => void;
  onSearch: () => void;
  onReset: () => void;
}

type AutocompleteOption = IAutoCompleteUIOptions<string, number>;

const renderEnumMenuItems = (options: IEnumOption[]) =>
  options.map((option) => (
    <MenuItem
      key={`${typeof option.value}-${option.value}`}
      value={option.value}
    >
      {option.label}
    </MenuItem>
  ));

export const BackupReportFilters = ({
  filters,
  catalog,
  disabled,
  onChange,
  onSearch,
  onReset,
}: BackupReportFiltersProps) => {
  const [creatorOptions, setCreatorOptions] = useState<AutocompleteOption[]>(
    [],
  );
  const [employeeOptions, setEmployeeOptions] = useState<AutocompleteOption[]>(
    [],
  );
  const [productOptions, setProductOptions] = useState<AutocompleteOption[]>(
    [],
  );

  const [selectedCreator, setSelectedCreator] =
    useState<AutocompleteOption | null>(null);
  const [selectedEmployee, setSelectedEmployee] =
    useState<AutocompleteOption | null>(null);
  const [selectedProduct, setSelectedProduct] =
    useState<AutocompleteOption | null>(null);

  const selectedCreatorRef = useRef<AutocompleteOption | null>(null);
  const selectedEmployeeRef = useRef<AutocompleteOption | null>(null);
  const selectedProductRef = useRef<AutocompleteOption | null>(null);

  const keepSelectedOnFirstPage = (
    newOptions: AutocompleteOption[],
    selected: AutocompleteOption | null,
    pageNumber?: number,
  ) => {
    if (pageNumber === 1 && selected) {
      return [
        selected,
        ...newOptions.filter((option) => option.value !== selected.value),
      ];
    }
    return newOptions;
  };

  const loadCreatorOptions = async (
    params: ILoadMoreParams,
    signal?: AbortSignal,
  ) => {
    const { data } = await getUsersSelectList(
      {
        Q: params.searchedValue,
        PageNumber: params.PageNumber,
        PageSize: params.PageSize,
      },
      { signal },
    );
    if (!data) return;

    const newOptions: AutocompleteOption[] = data.list.map((item) => ({
      label: item.name,
      value: item.id,
    }));
    const nextOptions = keepSelectedOnFirstPage(
      newOptions,
      selectedCreatorRef.current,
      params.PageNumber,
    );

    setCreatorOptions((prev) =>
      params.PageNumber === 1 ? [...nextOptions] : [...prev, ...newOptions],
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

    const newOptions: AutocompleteOption[] = data.list.map((item) => ({
      label: item.employeeName,
      value: item.employeeId,
    }));
    const nextOptions = keepSelectedOnFirstPage(
      newOptions,
      selectedEmployeeRef.current,
      params.PageNumber,
    );

    setEmployeeOptions((prev) =>
      params.PageNumber === 1 ? [...nextOptions] : [...prev, ...newOptions],
    );

    return data;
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

    const newOptions: AutocompleteOption[] = data.list.map((item) => ({
      label: item.name,
      value: item.id,
    }));
    const nextOptions = keepSelectedOnFirstPage(
      newOptions,
      selectedProductRef.current,
      params.PageNumber,
    );

    setProductOptions((prev) =>
      params.PageNumber === 1 ? [...nextOptions] : [...prev, ...newOptions],
    );

    return data;
  };

  const creatorValue =
    filters.creatorId === null
      ? null
      : selectedCreator?.value === filters.creatorId
        ? selectedCreator
        : (creatorOptions.find(
            (option) => option.value === filters.creatorId,
          ) ?? null);

  const employeeValue =
    filters.employeeId === null
      ? null
      : selectedEmployee?.value === filters.employeeId
        ? selectedEmployee
        : (employeeOptions.find(
            (option) => option.value === filters.employeeId,
          ) ?? null);

  const productValue =
    filters.productId === null
      ? null
      : selectedProduct?.value === filters.productId
        ? selectedProduct
        : (productOptions.find(
            (option) => option.value === filters.productId,
          ) ?? null);

  const handleReset = () => {
    selectedCreatorRef.current = null;
    selectedEmployeeRef.current = null;
    selectedProductRef.current = null;
    setSelectedCreator(null);
    setSelectedEmployee(null);
    setSelectedProduct(null);
    onReset();
  };

  return (
    <div className="flex flex-col gap-3">
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
        <AutocompleteUI
          fullWidth
          disabled={disabled}
          label="کاربر ایجادکننده"
          selectOption={creatorOptions}
          value={creatorValue}
          onLoadMore={loadCreatorOptions}
          onChange={(option) => {
            selectedCreatorRef.current = option;
            setSelectedCreator(option);
            onChange({ ...filters, creatorId: option ? option.value : null });
          }}
        />

        <AutocompleteUI
          fullWidth
          disabled={disabled}
          label="کارمند"
          selectOption={employeeOptions}
          value={employeeValue}
          onLoadMore={loadEmployeeOptions}
          onChange={(option) => {
            selectedEmployeeRef.current = option;
            setSelectedEmployee(option);
            onChange({ ...filters, employeeId: option ? option.value : null });
          }}
        />

        <AutocompleteUI
          fullWidth
          disabled={disabled}
          label="محصول"
          selectOption={productOptions}
          value={productValue}
          onLoadMore={loadProductOptions}
          onChange={(option) => {
            selectedProductRef.current = option;
            setSelectedProduct(option);
            onChange({ ...filters, productId: option ? option.value : null });
          }}
        />

        <DatePickerUI
          fullWidth
          disabled={disabled}
          mode="range"
          label="بازه تاریخ ایجاد"
          value={filters.dateRange}
          onChange={(value) =>
            onChange({ ...filters, dateRange: value as DayRange })
          }
        />

        <SelectFieldUI
          label="نوع بک‌آپ"
          value={filters.backupType}
          disabled={disabled}
          onChange={(event) =>
            onChange({
              ...filters,
              backupType: event.target.value as IReportFilters["backupType"],
            })
          }
        >
          <MenuItem value="">همه</MenuItem>
          {renderEnumMenuItems(catalog.backupTypes)}
        </SelectFieldUI>

        <SelectFieldUI
          label="محل ذخیره‌سازی"
          value={filters.backupLocationType}
          disabled={disabled}
          onChange={(event) =>
            onChange({
              ...filters,
              backupLocationType: event.target
                .value as IReportFilters["backupLocationType"],
            })
          }
        >
          <MenuItem value="">همه</MenuItem>
          {renderEnumMenuItems(catalog.backupLocations)}
        </SelectFieldUI>

        <SelectFieldUI
          label="وضعیت بک‌آپ"
          value={filters.backupStatusType}
          disabled={disabled}
          onChange={(event) =>
            onChange({
              ...filters,
              backupStatusType: event.target
                .value as IReportFilters["backupStatusType"],
            })
          }
        >
          <MenuItem value="">همه</MenuItem>
          {renderEnumMenuItems(catalog.backupStatuses)}
        </SelectFieldUI>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-1.5 text-[11px] text-slate-400">
          {(catalog.backupTypes.length === 0 ||
            catalog.backupLocations.length === 0 ||
            catalog.backupStatuses.length === 0) && (
            <>
              <ICONS.Info className="size-3.5 shrink-0" />
              <span>
                گزینه‌های فیلترهای نوع، محل و وضعیت بک‌آپ به‌صورت خودکار از
                گزارش‌های موجود تکمیل می‌شوند.
              </span>
            </>
          )}
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <ButtonUI
            type="button"
            variant="outlined"
            color="inherit"
            disabled={disabled}
            onClick={handleReset}
            startIcon={<ICONS.Close className="size-4" />}
            className="!text-xs"
          >
            حذف فیلترها
          </ButtonUI>
          <ButtonUI
            type="button"
            disabled={disabled}
            onClick={onSearch}
            startIcon={<ICONS.Search className="size-4" />}
            className="!text-xs"
          >
            اعمال فیلترها
          </ButtonUI>
        </div>
      </div>
    </div>
  );
};
