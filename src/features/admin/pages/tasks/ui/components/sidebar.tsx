import { useState } from "react";
import { Stack } from "@mui/material";

import {
  getEmployeeSelectList,
  getTaskBoardSelectList,
  getUsersSelectList,
} from "@/shared/services";

import { DatePickerUI } from "@/shared/ui/datePicker";
import { TextFieldUI } from "@/shared/ui/textFieldUI";
import { ButtonUI } from "@/shared/ui/buttonUI";
import { AutocompleteUI } from "@/shared/ui/autoCompleteUI";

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
    },
    actions: {
      setName,
      setTaskBoard,
      setEmployee,
      setUser,
      setDueDate,
      setPriority,
      setTaskStatus,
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

  return (
    <Stack className="!space-y-3">
      <TextFieldUI
        disabled={isLoading}
        label="عنوان تسک"
        value={name}
        onChange={setName}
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
        label="وضعیت"
        selectOption={taskStatusOptions}
        value={taskStatus}
        onChange={setTaskStatus}
      />

      <AutocompleteUI
        disabled={isLoading}
        label="اولویت"
        selectOption={priorityOptions}
        value={priority}
        onChange={setPriority}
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
