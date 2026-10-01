import { useState } from "react";
import { getEmployeeSelectList } from "@/shared/services";
import { ILoadMoreParams } from "@/shared/constants/types";
import { numberCheck } from "@/shared/lib/helper/numberCheck";
import {
  AutocompleteUI,
  IAutoCompleteUIOptions,
} from "@/shared/ui/autoCompleteUI";
import { DatePickerUI } from "@/shared/ui/datePicker";
import { SidebarFilter } from "@/shared/modules/sidebarFilter";
import { TextFieldUI } from "@/shared/ui/textFieldUI";
import { DayValue } from "@hassanmojab/react-modern-calendar-datepicker";
import { getSourcesSelectList, getStagesSelectList } from "../../services";
import { useSalesOpportunityCtx } from "../context/hooks";

type IOption = IAutoCompleteUIOptions<string, number>;

export default function Sidebar() {
  const {
    states: { isLoading, searchFilters },
    actions: { setSearchFilters },
    handlers: { getAllSalesOpportunityAsync },
  } = useSalesOpportunityCtx();

  const [stageOptions, setStageOptions] = useState<IOption[]>([]);
  const [sourceOptions, setSourceOptions] = useState<IOption[]>([]);
  const [employeeOptions, setEmployeeOptions] = useState<IOption[]>([]);

  const updateFilter = <K extends keyof typeof searchFilters>(
    key: K,
    value: (typeof searchFilters)[K],
  ) => {
    setSearchFilters((current) => ({ ...current, [key]: value }));
  };

  const loadStageOptions = async (
    params: ILoadMoreParams,
    signal?: AbortSignal,
  ) => {
    const { data } = await getStagesSelectList(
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
    setStageOptions((current) =>
      params.PageNumber === 1 ? options : [...current, ...options],
    );
    return data;
  };

  const loadSourceOptions = async (
    params: ILoadMoreParams,
    signal?: AbortSignal,
  ) => {
    const { data } = await getSourcesSelectList(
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

  const selectedOption = (options: IOption[], value: number | null) =>
    options.find((option) => option.value === value) ?? null;

  return (
    <SidebarFilter
      disabled={isLoading}
      onSearch={() => getAllSalesOpportunityAsync({ reset: true })}
      onRemoveFilters={() =>
        getAllSalesOpportunityAsync({ reset: true, clearFilters: true })
      }
    >
      <TextFieldUI
        disabled={isLoading}
        label="عنوان"
        value={searchFilters.Title}
        onChange={(value) => updateFilter("Title", value)}
      />
      <DatePickerUI
        fullWidth
        disabled={isLoading}
        mode="single"
        label="تاریخ فروش"
        value={searchFilters.SalesDate}
        onChange={(value) => updateFilter("SalesDate", value as DayValue)}
      />
      <TextFieldUI
        disabled={isLoading}
        label="مبلغ"
        value={searchFilters.Amount}
        onChange={(value) =>
          numberCheck(
            value,
            (nextValue) => updateFilter("Amount", nextValue),
            true,
          )
        }
      />
      <AutocompleteUI
        disabled={isLoading}
        label="مرحله فروش"
        selectOption={stageOptions}
        value={selectedOption(
          stageOptions,
          searchFilters.SalesOpportunityStage,
        )}
        onChange={(option) =>
          updateFilter("SalesOpportunityStage", option?.value ?? null)
        }
        onLoadMore={loadStageOptions}
      />
      <AutocompleteUI
        disabled={isLoading}
        label="منبع فرصت"
        selectOption={sourceOptions}
        value={selectedOption(
          sourceOptions,
          searchFilters.SalesOpportunitySource,
        )}
        onChange={(option) =>
          updateFilter("SalesOpportunitySource", option?.value ?? null)
        }
        onLoadMore={loadSourceOptions}
      />
      <TextFieldUI
        disabled={isLoading}
        label="احتمال فروش"
        value={searchFilters.SalesProbability}
        onChange={(value) =>
          numberCheck(value, (nextValue) =>
            updateFilter("SalesProbability", nextValue),
          )
        }
      />
      <AutocompleteUI
        disabled={isLoading}
        label="کارمند"
        selectOption={employeeOptions}
        value={selectedOption(employeeOptions, searchFilters.EmployeeId)}
        onChange={(option) => updateFilter("EmployeeId", option?.value ?? null)}
        onLoadMore={loadEmployeeOptions}
      />
    </SidebarFilter>
  );
}
