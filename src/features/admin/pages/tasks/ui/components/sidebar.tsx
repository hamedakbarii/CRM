import { useState } from "react";
import { Stack } from "@mui/material";

import {
  getCustomersSelectList,
  getEmployeeSelectList,
  getTaskBoardSelectList,
  getTaskLabelSelectList,
  getUsersSelectList,
} from "@/shared/services";

import { DatePickerUI } from "@/shared/ui/datePicker";
import { TextFieldUI } from "@/shared/ui/textFieldUI";
import { ButtonUI } from "@/shared/ui/buttonUI";
import { AutocompleteUI } from "@/shared/ui/autoCompleteUI";
import { numberCheck } from "@/shared/lib/helper/numberCheck";

import { useTasksCtx } from "../context/hooks";

import { ICONS } from "@/shared/constants/icons";
import { ILoadMoreParams } from "@/shared/constants/types";
import { IAutoCompleteUIOptions } from "@/shared/ui/autoCompleteUI";

import { DayValue } from "@hassanmojab/react-modern-calendar-datepicker";
import { Priority, PriorityLabel } from "@/shared/constants/enums/priority";
import {
  TaskStatus,
  TaskStatusLabel,
} from "@/shared/constants/enums/taskStatus";
import { AutocompleteMultipleUI } from "@/shared/ui/autocompleteMultipleUI";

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

export const Sidebar = () => {
  const {
    states: {
      isLoading,
      name,
      taskBoard,
      employee,
      user,
      dueDate,
      priority,
      taskStatus,
      createDate,
      taskId,
      customers,
      taskLabels,
    },
    actions: {
      setName,
      setTaskBoard,
      setEmployee,
      setUser,
      setDueDate,
      setPriority,
      setTaskStatus,
      setCreateDate,
      setTaskId,
      setCustomers,
      setTaskLabels,
    },
    handlers: { getTasksList },
  } = useTasksCtx();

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
    <Stack className="!space-y-3">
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
        mode="single"
        label="تاریخ سر رسید"
        value={dueDate}
        onChange={(v) => setDueDate(v as DayValue)}
      />

      <AutocompleteUI
        disabled={isLoading}
        label="تسک بورد"
        selectOption={taskBoardOptions}
        value={taskBoard}
        onChange={setTaskBoard}
        onLoadMore={loadTaskBoardOptions}
      />
      <AutocompleteUI
        disabled={isLoading}
        label="کارمند"
        selectOption={employeeOptions}
        value={employee}
        onChange={setEmployee}
        onLoadMore={loadEmployeeOptions}
      />
      <AutocompleteUI
        disabled={isLoading}
        label="کاربر ایجاد کننده"
        selectOption={userOptions}
        value={user}
        onChange={setUser}
        onLoadMore={loadUserOptions}
      />

      <AutocompleteUI
        disabled={isLoading}
        label="وضعیت"
        selectOption={taskStatusOptions}
        value={taskStatusOptions.find((o) => o.value === taskStatus) || null}
        onChange={(o) => setTaskStatus(o ? o.value : null)}
      />

      <AutocompleteUI
        disabled={isLoading}
        label="اولویت"
        selectOption={priorityOptions}
        value={priorityOptions.find((o) => o.value === priority) || null}
        onChange={(o) => setPriority(o ? o.value : null)}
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

      <ButtonUI
        disabled={isLoading}
        onClick={() => getTasksList({})}
        className="!py-2 !sticky bottom-0 z-10"
        endIcon={<ICONS.Search className="size-4" />}
      >
        جستجو
      </ButtonUI>
    </Stack>
  );
};
