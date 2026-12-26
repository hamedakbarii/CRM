import { useRef, useState } from "react";

import { MenuItem } from "@mui/material";
import type { DayRange } from "@hassanmojab/react-modern-calendar-datepicker";

import { getEmployeeSelectList } from "@/shared/services";
import type { ILoadMoreParams } from "@/shared/constants/types";
import { AutocompleteUI } from "@/shared/ui/autoCompleteUI";
import type { IAutoCompleteUIOptions } from "@/shared/ui/autoCompleteUI";
import { DatePickerUI } from "@/shared/ui/datePicker";
import { SelectFieldUI } from "@/shared/ui/selectFieldUI";

import type { IDailyReportFilters } from "../utils/employeeReportUtils";
import type { IEnumOption } from "../utils/reportUtils";

interface EmployeeReportFiltersProps {
  filters: IDailyReportFilters;
  statusOptions: IEnumOption[];
  disabled?: boolean;
  showEmployeeFilter?: boolean;
  showStatusFilter?: boolean;
  onChange: (next: IDailyReportFilters) => void;
}

type AutocompleteOption = IAutoCompleteUIOptions<string, number>;

export const EmployeeReportFilters = ({
  filters,
  statusOptions,
  disabled,
  showEmployeeFilter,
  showStatusFilter,
  onChange,
}: EmployeeReportFiltersProps) => {
  const [employeeOptions, setEmployeeOptions] = useState<AutocompleteOption[]>(
    [],
  );
  const [selectedEmployee, setSelectedEmployee] =
    useState<AutocompleteOption | null>(null);
  const selectedEmployeeRef = useRef<AutocompleteOption | null>(null);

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
    const selected = selectedEmployeeRef.current;
    const nextOptions =
      params.PageNumber === 1 && selected
        ? [
            selected,
            ...newOptions.filter((option) => option.value !== selected.value),
          ]
        : newOptions;

    setEmployeeOptions((prev) =>
      params.PageNumber === 1 ? [...nextOptions] : [...prev, ...newOptions],
    );

    return data;
  };

  const employeeValue =
    filters.employeeId === null
      ? null
      : selectedEmployee?.value === filters.employeeId
        ? selectedEmployee
        : (employeeOptions.find(
            (option) => option.value === filters.employeeId,
          ) ?? null);

  return (
    <div className="flex flex-col gap-3">
      {showEmployeeFilter && (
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
      )}

      {showStatusFilter && (
        <SelectFieldUI
          label="وضعیت گزارش"
          value={
            filters.reportStatus === "" ? "" : String(filters.reportStatus)
          }
          disabled={disabled}
          onChange={(event) => {
            const nextValue = String(event.target.value ?? "");
            if (nextValue === "") {
              onChange({ ...filters, reportStatus: "" });
              return;
            }
            const option = statusOptions.find(
              (item) => String(item.value) === nextValue,
            );
            onChange({
              ...filters,
              reportStatus: option ? option.value : nextValue,
            });
          }}
        >
          <MenuItem value="">همه وضعیت‌ها</MenuItem>
          {statusOptions.map((option) => (
            <MenuItem
              key={`${typeof option.value}-${option.value}`}
              value={String(option.value)}
            >
              {option.label}
            </MenuItem>
          ))}
        </SelectFieldUI>
      )}

      <DatePickerUI
        fullWidth
        disabled={disabled}
        mode="range"
        label="بازه تاریخ گزارش"
        value={filters.dateRange}
        onChange={(value) =>
          onChange({ ...filters, dateRange: value as DayRange })
        }
      />
    </div>
  );
};
