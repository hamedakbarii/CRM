import { useRef, useState } from "react";

import type { DayRange } from "@hassanmojab/react-modern-calendar-datepicker";

import { getEmployeeSelectList } from "@/shared/services";
import type { ILoadMoreParams } from "@/shared/constants/types";
import { AutocompleteUI } from "@/shared/ui/autoCompleteUI";
import type { IAutoCompleteUIOptions } from "@/shared/ui/autoCompleteUI";
import { DatePickerUI } from "@/shared/ui/datePicker";

import type { IEmployeeReportFilters } from "../utils/employeeReportUtils";

interface EmployeeReportFiltersProps {
  filters: IEmployeeReportFilters;
  disabled?: boolean;
  hideEmployeeFilter?: boolean;
  onChange: (next: IEmployeeReportFilters) => void;
}

type AutocompleteOption = IAutoCompleteUIOptions<string, number>;

export const EmployeeReportFilters = ({
  filters,
  disabled,
  hideEmployeeFilter,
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
      {!hideEmployeeFilter && (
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
