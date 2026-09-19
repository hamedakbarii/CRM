import { useState } from "react";

import {
  getTaskBoardSelectList,
  getTaskLabelSelectList,
} from "@/shared/services";
import { numberCheck } from "@/shared/lib/helper/numberCheck";

import { DatePickerUI } from "@/shared/ui/datePicker";
import { TextFieldUI } from "@/shared/ui/textFieldUI";
import { AutocompleteUI } from "@/shared/ui/autoCompleteUI";
import { AutocompleteMultipleUI } from "@/shared/ui/autocompleteMultipleUI";
import { SidebarFilter } from "@/shared/modules/sidebarFilter";

import { useTasksCtx } from "../context/hooks";

import { ILoadMoreParams } from "@/shared/constants/types";
import { IAutoCompleteUIOptions } from "@/shared/ui/autoCompleteUI";

import {
  DayRange,
  DayValue,
} from "@hassanmojab/react-modern-calendar-datepicker";

import { OrderBy, OrderByLabel } from "@/shared/constants/enums/orderBy";
import {
  OrderTypes,
  OrderTypesLabel,
} from "@/shared/constants/enums/orderTypes";
// import { ResetFilterButton } from "./ResetFilterButton";
// import { ButtonUI } from "@/shared/ui/buttonUI";
// import { ICONS } from "@/shared/constants/icons";

const orderByOptions = Object.entries(OrderBy)
  .filter(([, v]) => typeof v === "number")
  .map(([, v]) => ({
    label: OrderByLabel[v as OrderBy],
    value: v as OrderBy,
  }));
const orderTypesOptions = Object.entries(OrderTypes)
  .filter(([, v]) => typeof v === "number")
  .map(([, v]) => ({
    label: OrderTypesLabel[v as OrderTypes],
    value: v as OrderTypes,
  }));

export const Sidebar = () => {
  const {
    states: {
      isLoading,
      updateDate,
      name,
      taskBoard,
      taskId,
      dueDateRange,
      createDateRange,
      orderBy,
      orderType,
      taskLabels,
    },
    actions: {
      setUpdateDate,
      setName,
      setTaskBoard,
      setTaskId,
      setDueDateRange,
      setCreateDateRange,
      setOrderBy,
      setOrderType,
      setTaskLabels,
    },
    handlers: { getTasksList, handlePersistParams },
  } = useTasksCtx();

  const [taskBoardOptions, setTaskBoardOptions] = useState<
    IAutoCompleteUIOptions<string, number>[]
  >([]);

  const [taskLabelOptions, setTaskLabelOptions] = useState<
    IAutoCompleteUIOptions<string, number>[]
  >([]);

  const loadTaskBoardOptions = async (
    params: ILoadMoreParams,
    signal?: AbortSignal,
  ) => {
    const { data } = await getTaskBoardSelectList(
      {
        Q: params.searchedValue,
        PageNumber: params.PageNumber,
        PageSize: params.PageSize,
      },
      { signal },
    );
    if (!data) return;

    const newOptions = data.list.map((u) => ({
      label: u.name,
      value: u.id,
    }));

    setTaskBoardOptions((prev) =>
      params.PageNumber === 1 ? [...newOptions] : [...prev, ...newOptions],
    );

    return data;
  };

  const loadTaskLabelOptions = async (
    params: ILoadMoreParams,
    signal?: AbortSignal,
  ) => {
    const { data } = await getTaskLabelSelectList(
      {
        Q: params.searchedValue,
        PageNumber: params.PageNumber,
        PageSize: params.PageSize,
      },
      { signal },
    );
    if (!data) return;

    const newOptions = data.list.map((u) => ({
      label: u.name,
      value: u.id,
    }));

    setTaskLabelOptions((prev) =>
      params.PageNumber === 1 ? [...newOptions] : [...prev, ...newOptions],
    );

    return data;
  };

  return (
    <SidebarFilter
      onSearch={() => {
        handlePersistParams();
        getTasksList({});
      }}
      onRemoveFilters={() => getTasksList({ reset: true })}
    >
      <TextFieldUI
        disabled={isLoading}
        label="عنوان تسک"
        value={name}
        onChange={setName}
      />
      <TextFieldUI
        disabled={isLoading}
        label="شماره تسک"
        value={taskId}
        onChange={(v) => numberCheck(v, setTaskId)}
      />
      <DatePickerUI
        fullWidth
        disabled={isLoading}
        mode="range"
        label="بازه تاریخ ایجاد"
        value={createDateRange}
        onChange={(v) => setCreateDateRange(v as DayRange)}
      />
      <DatePickerUI
        fullWidth
        disabled={isLoading}
        mode="single"
        label="تاریخ بروزرسانی"
        value={updateDate}
        onChange={(v) => setUpdateDate(v as DayValue)}
      />
      <DatePickerUI
        fullWidth
        disabled={isLoading}
        mode="range"
        label="بازه تاریخ سررسید"
        value={dueDateRange}
        onChange={(v) => setDueDateRange(v as DayRange)}
      />

      <AutocompleteMultipleUI
        disabled={isLoading}
        label="تسک بورد"
        selectOption={taskBoardOptions}
        value={taskBoard}
        onChange={setTaskBoard}
        onLoadMore={loadTaskBoardOptions}
      />

      <AutocompleteUI
        disabled={isLoading}
        label="نوع مرتب سازی"
        selectOption={orderByOptions}
        value={orderByOptions.find((o) => o.value === orderBy) || null}
        onChange={(o) => setOrderBy(o ? o.value : null)}
      />

      <AutocompleteUI
        disabled={isLoading}
        label="ترتیب مرتب سازی"
        selectOption={orderTypesOptions}
        value={orderTypesOptions.find((o) => o.value === orderType) || null}
        onChange={(o) => setOrderType(o ? o.value : null)}
      />

      <AutocompleteMultipleUI
        disabled={isLoading}
        label="برچسب"
        selectOption={taskLabelOptions}
        value={taskLabels}
        onChange={setTaskLabels}
        onLoadMore={loadTaskLabelOptions}
      />
      {/* <div className="flex">
        <ResetFilterButton className="w-full">
          <ButtonUI
            fullWidth
            className="!py-2 !sticky bottom-0 z-10 !bg-gray-200 text-black!"
            endIcon={<ICONS.Close className="size-4" />}
          >
            حذف فیلتر ها
          </ButtonUI>
        </ResetFilterButton>
      </div> */}
    </SidebarFilter>
  );
};
