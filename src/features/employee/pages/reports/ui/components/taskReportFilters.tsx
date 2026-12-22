import { useRef, useState } from "react";

import { MenuItem } from "@mui/material";
import type { DayRange } from "@hassanmojab/react-modern-calendar-datepicker";

import { getEmployeeSelectList } from "@/shared/services";
import type { ILoadMoreParams } from "@/shared/constants/types";
import { numberCheck } from "@/shared/lib/helper/numberCheck";
import { AutocompleteUI } from "@/shared/ui/autoCompleteUI";
import type { IAutoCompleteUIOptions } from "@/shared/ui/autoCompleteUI";
import { DatePickerUI } from "@/shared/ui/datePicker";
import { SelectFieldUI } from "@/shared/ui/selectFieldUI";
import { TextFieldUI } from "@/shared/ui/textFieldUI";

import {
  taskStatusOptions,
  type ITaskReportFilters,
} from "../utils/taskReportUtils";

interface TaskReportFiltersProps {
  filters: ITaskReportFilters;
  disabled?: boolean;
  hideEmployeeFilter?: boolean;
  onChange: (next: ITaskReportFilters) => void;
}

type AutocompleteOption = IAutoCompleteUIOptions<string, number>;

export const TaskReportFilters = ({
  filters,
  disabled,
  hideEmployeeFilter,
  onChange,
}: TaskReportFiltersProps) => {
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
    const firstPageOptions =
      params.PageNumber === 1 && selected
        ? [
            selected,
            ...newOptions.filter((option) => option.value !== selected.value),
          ]
        : newOptions;

    setEmployeeOptions((prev) =>
      params.PageNumber === 1 ? [...firstPageOptions] : [...prev, ...newOptions],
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
      <TextFieldUI
        fullWidth
        disabled={disabled}
        label="کد تسک"
        value={filters.taskCode}
        onChange={(value) =>
          numberCheck(value, (validValue) =>
            onChange({ ...filters, taskCode: validValue }),
          )
        }
      />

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

      <SelectFieldUI
        label="وضعیت شروع"
        value={filters.startTaskStatus}
        disabled={disabled}
        onChange={(event) =>
          onChange({
            ...filters,
            startTaskStatus: event.target
              .value as ITaskReportFilters["startTaskStatus"],
          })
        }
      >
        <MenuItem value="">همه</MenuItem>
        {taskStatusOptions.map((option) => (
          <MenuItem key={option.value} value={option.value}>
            {option.label}
          </MenuItem>
        ))}
      </SelectFieldUI>

      <SelectFieldUI
        label="وضعیت پایان"
        value={filters.endTaskStatus}
        disabled={disabled}
        onChange={(event) =>
          onChange({
            ...filters,
            endTaskStatus: event.target
              .value as ITaskReportFilters["endTaskStatus"],
          })
        }
      >
        <MenuItem value="">همه</MenuItem>
        {taskStatusOptions.map((option) => (
          <MenuItem key={option.value} value={option.value}>
            {option.label}
          </MenuItem>
        ))}
      </SelectFieldUI>

      <DatePickerUI
        fullWidth
        disabled={disabled}
        mode="range"
        label="بازه تاریخ"
        value={filters.dateRange}
        onChange={(value) =>
          onChange({ ...filters, dateRange: value as DayRange })
        }
      />
    </div>
  );
};
