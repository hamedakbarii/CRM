import { useState } from "react";

import {
  getCustomersSelectList,
  getEmployeeSelectList,
  getTaskBoardSelectList,
  getTaskLabelSelectList,
  getUsersSelectList,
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
import { Priority, PriorityLabel } from "@/shared/constants/enums/priority";
import {
  TaskStatus,
  TaskStatusLabel,
} from "@/shared/constants/enums/taskStatus";
import { OrderBy, OrderByLabel } from "@/shared/constants/enums/orderBy";
import {
  OrderTypes,
  OrderTypesLabel,
} from "@/shared/constants/enums/orderTypes";
import { useAppSelector } from "@/app/store/hooks/useAppSelector";
import { Checkbox, FormControlLabel } from "@mui/material";

const priorityOptions = Object.entries(Priority)
  .filter(([, v]) => typeof v === "number")
  .map(([, v]) => ({
    label: PriorityLabel[v as Priority],
    value: v as Priority,
  }));
const taskStatusOptions = Object.entries(TaskStatus)
  .filter(([, v]) => typeof v === "number")
  .map(([, v]) => ({
    label: TaskStatusLabel[v as TaskStatus],
    value: v as TaskStatus,
  }));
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
      createDate,
      updateDate,
      name,
      taskBoard,
      taskId,
      dueDateRange,
      createDateRange,
      users,
      taskStatus,
      priorities,
      orderBy,
      orderType,
      employees,
      customers,
      taskLabels,
      showMyTask,
    },
    actions: {
      setCreateDate,
      setUpdateDate,
      setName,
      setTaskBoard,
      setTaskId,
      setDueDateRange,
      setCreateDateRange,
      setUsers,
      setTaskStatus,
      setPriorities,
      setOrderBy,
      setOrderType,
      setEmployees,
      setCustomers,
      setTaskLabels,
      setShowMyTask,
    },
    handlers: { getTasksList, handlePersistParams },
  } = useTasksCtx();
  const { userInfo } = useAppSelector((s) => s.user);

  const [taskBoardOptions, setTaskBoardOptions] = useState<
    IAutoCompleteUIOptions<string, number>[]
  >([]);
  const [employeeOptions, setEmployeeOptions] = useState<
    IAutoCompleteUIOptions<string, number>[]
  >([]);
  const [userOptions, setUserOptions] = useState<
    IAutoCompleteUIOptions<string, number>[]
  >([]);
  const [taskLabelOptions, setTaskLabelOptions] = useState<
    IAutoCompleteUIOptions<string, number>[]
  >([]);
  const [customerOptions, setCustomerOptions] = useState<
    IAutoCompleteUIOptions<string, number, never, string | null>[]
  >([]);

  console.log({ showMyTask });

  const loadUserOptions = async (
    params: ILoadMoreParams,
    signal?: AbortSignal
  ) => {
    const { data } = await getUsersSelectList(
      {
        Q: params.searchedValue,
        PageNumber: params.PageNumber,
        PageSize: params.PageSize,
      },
      { signal }
    );
    if (!data) return;

    const newOptions = data.list.map((u) => ({
      label: u.name,
      value: u.id,
    }));

    setUserOptions((prev) =>
      params.PageNumber === 1 ? [...newOptions] : [...prev, ...newOptions]
    );

    return data;
  };

  const loadEmployeeOptions = async (
    params: ILoadMoreParams,
    signal?: AbortSignal
  ) => {
    const { data } = await getEmployeeSelectList(
      {
        Q: params.searchedValue,
        PageNumber: params.PageNumber,
        PageSize: params.PageSize,
      },
      { signal }
    );
    if (!data) return;

    const newOptions = data.list.map((u) => ({
      label: u.employeeName,
      value: u.employeeId,
    }));

    setEmployeeOptions((prev) =>
      params.PageNumber === 1 ? [...newOptions] : [...prev, ...newOptions]
    );

    return data;
  };

  const loadTaskBoardOptions = async (
    params: ILoadMoreParams,
    signal?: AbortSignal
  ) => {
    const { data } = await getTaskBoardSelectList(
      {
        Q: params.searchedValue,
        PageNumber: params.PageNumber,
        PageSize: params.PageSize,
      },
      { signal }
    );
    if (!data) return;

    const newOptions = data.list.map((u) => ({
      label: u.name,
      value: u.id,
    }));

    setTaskBoardOptions((prev) =>
      params.PageNumber === 1 ? [...newOptions] : [...prev, ...newOptions]
    );

    return data;
  };

  const loadTaskLabelOptions = async (
    params: ILoadMoreParams,
    signal?: AbortSignal
  ) => {
    const { data } = await getTaskLabelSelectList(
      {
        Q: params.searchedValue,
        PageNumber: params.PageNumber,
        PageSize: params.PageSize,
      },
      { signal }
    );
    if (!data) return;

    const newOptions = data.list.map((u) => ({
      label: u.name,
      value: u.id,
    }));

    setTaskLabelOptions((prev) =>
      params.PageNumber === 1 ? [...newOptions] : [...prev, ...newOptions]
    );

    return data;
  };

  const loadCustomerOptions = async (
    params: ILoadMoreParams,
    signal?: AbortSignal
  ) => {
    const { data } = await getCustomersSelectList(
      {
        Q: params.searchedValue,
        PageNumber: params.PageNumber,
        PageSize: params.PageSize,
      },
      { signal }
    );
    if (!data) return;

    const newOptions = data.list.map((c) => ({
      label: c.name,
      value: c.id,
      picture: c.picture?.startsWith("/") ? c.picture : null,
    }));

    setCustomerOptions((prev) =>
      params.PageNumber === 1 ? [...newOptions] : [...prev, ...newOptions]
    );

    return data;
  };

  return (
    <SidebarFilter
      onSearch={() => {
        handlePersistParams();
        getTasksList({});
      }}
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
        mode="single"
        label="تاریخ ایجاد"
        value={createDate}
        onChange={(v) => setCreateDate(v as DayValue)}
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

      <AutocompleteUI
        disabled={isLoading}
        label="تسک بورد"
        selectOption={taskBoardOptions}
        value={taskBoard}
        onChange={setTaskBoard}
        onLoadMore={loadTaskBoardOptions}
      />
      <AutocompleteMultipleUI
        disabled={isLoading}
        label="کارمند"
        selectOption={employeeOptions}
        value={employees}
        onChange={setEmployees}
        onLoadMore={loadEmployeeOptions}
      />
      <AutocompleteMultipleUI
        disabled={isLoading}
        label="کاربر ایجاد کننده"
        selectOption={userOptions}
        value={users}
        onChange={setUsers}
        onLoadMore={loadUserOptions}
      />

      <AutocompleteMultipleUI
        disabled={isLoading}
        label="وضعیت"
        selectOption={taskStatusOptions}
        value={taskStatus}
        onChange={setTaskStatus}
      />

      <AutocompleteMultipleUI
        disabled={isLoading}
        label="اولویت"
        selectOption={priorityOptions}
        value={priorities}
        onChange={setPriorities}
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
        label="مشتری"
        selectOption={customerOptions}
        value={customers}
        onChange={setCustomers}
        onLoadMore={loadCustomerOptions}
      />

      <AutocompleteMultipleUI
        disabled={isLoading}
        label="برچسب"
        selectOption={taskLabelOptions}
        value={taskLabels}
        onChange={setTaskLabels}
        onLoadMore={loadTaskLabelOptions}
      />

      {userInfo && userInfo.employeeId !== null && (
        <FormControlLabel
          disabled={isLoading}
          label="تسک‌های من"
          control={
            <Checkbox
              size="small"
              checked={showMyTask}
              onChange={(_, c) => {
                const employeeId = userInfo.employeeId;
                if (!employeeId) return;

                if (c) {
                  setEmployees((prev) => [
                    ...prev,
                    {
                      label: userInfo.name,
                      value: employeeId,
                    },
                  ]);
                } else {
                  const newList = employees.filter(
                    (o) => o.value !== employeeId
                  );
                  setEmployees(newList);
                }

                setShowMyTask(c);
              }}
            />
          }
        />
      )}
    </SidebarFilter>
  );
};
