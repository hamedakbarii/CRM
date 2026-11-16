import { useEffect, useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";

import { copyToClipboard } from "@/shared/lib/helper/copyToClipboard";
import {
  applyUsageOrder,
  registerOptionUsage,
} from "@/shared/lib/helper/selectOptionsUsage";
import {
  toPersianDateWithDigits,
  toPersianDigits,
} from "@/shared/lib/helper/dateTimeHelper";
import localStorageUtils from "@/shared/lib/utils/localStorage";
import {
  getCustomersSelectList,
  getEmployeeSelectList,
  getTaskBoardSelectList,
  getTaskLabelSelectList,
} from "@/shared/services";

import { useTabCtx } from "@/app/providers/tabProvider/hooks";
import { AutocompleteMultipleUI } from "@/shared/ui/autocompleteMultipleUI";
import { ButtonUI } from "@/shared/ui/buttonUI";
import { PopoverCol } from "@/shared/ui/popoverCol";
import MuiTable from "@/shared/ui/table/muiTable";
import toast from "@/shared/ui/toast";
import { TooltipUI } from "@/shared/ui/tooltipUI";

import { useTasksCtx } from "../context/hooks";

import {
  AdminRoutes,
  AdminRoutesLabel,
} from "@/app/routes/privateRoutes/admin/types";
import { localStoragesName } from "@/shared/constants/enums";
import { Priority, PriorityLabel } from "@/shared/constants/enums/priority";
import {
  TaskStatus,
  TaskStatusColor,
  TaskStatusLabel,
} from "@/shared/constants/enums/taskStatus";
import {
  TaskTypes,
  TaskTypesIcons,
  TaskTypesLabel,
} from "@/shared/constants/enums/taskType";
import { ICONS } from "@/shared/constants/icons";
import { ILoadMoreParams } from "@/shared/constants/types";
import { IAutoCompleteUIOptions } from "@/shared/ui/autoCompleteUI";
import { IColumn } from "@/shared/ui/table/muiTable";
import { IGetTasksResponse } from "../../services/models/getTasks";
import { ITaskParams, TaskFilterType } from "../context/interface";

const taskStatusOptions = Object.entries(TaskStatus)
  .filter(([, v]) => typeof v === "number")
  .map(([, v]) => ({
    label: TaskStatusLabel[v as TaskStatus],
    value: v as TaskStatus,
    color: TaskStatusColor[v as TaskStatus],
  }));
const priorityOptions = Object.entries(Priority)
  .filter(([, v]) => typeof v === "number")
  .map(([, v]) => ({
    label: PriorityLabel[v as Priority],
    value: v as Priority,
  }));
const priorityColors: Record<Priority, string> = {
  [Priority.NoImportance]: "#9ca3af",
  [Priority.LowImportance]: "#1E90FF",
  [Priority.Medium]: "#eab308",
  [Priority.Urgent]: "#f97316",
  [Priority.VeryUrgent]: "#ef4444",
};
const taskTypeOptions = Object.entries(TaskTypes)
  .filter(([, v]) => typeof v === "number")
  .map(([, v]) => ({
    label: TaskTypesLabel[v as TaskTypes],
    value: v as TaskTypes,
  }));

export const Table = () => {
  const [employeeOptions, setEmployeeOptions] = useState<
    IAutoCompleteUIOptions<string, number>[]
  >([]);
  const [customerOptions, setCustomerOptions] = useState<
    IAutoCompleteUIOptions<string, number, never, string | null>[]
  >([]);
  const [userOptions, setUserOptions] = useState<
    IAutoCompleteUIOptions<string, number>[]
  >([]);
  const [taskLabelOptions, setTaskLabelOptions] = useState<
    IAutoCompleteUIOptions<string, number>[]
  >([]);
  const [taskBoardOptions, setTaskBoardOptions] = useState<
    IAutoCompleteUIOptions<string, number>[]
  >([]);

  const storedParams = localStorageUtils.getItem(
    localStoragesName.taskParamsKey,
  ) as ITaskParams | undefined;

  const {
    states: { tabItems },
    handlers: { onNavigate },
  } = useTabCtx();

  const location = useLocation();
  const navigate = useNavigate();

  const {
    states: {
      isLoading,
      tasksList,
      selectedTask,
      pageNumber,
      pageSize,
      taskStatus,
      taskTypes,
      priorities,
      employees,
      customers,
      taskLabels,
      users,
      taskBoard,
      taskFilter,
    },
    actions: {
      setPageNumber,
      setPageSize,
      setSelectedTask,
      setTaskStatus,
      setTaskTypes,
      setPriorities,
      setEmployees,
      setCustomers,
      setTaskLabels,
      setUsers,
      setTaskBoard,
    },
    handlers: { getTasksList, handlePersistParams },
  } = useTasksCtx();

  const loadUserOptions = async (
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

    const truncateText = (text: string, maxLength: number = 30) => {
      if (!text) return text;
      return text?.length > maxLength
        ? `${text.substring(0, maxLength)}...`
        : text;
    };

    const newOptions = data.list.map((u) => ({
      label: truncateText(u.employeeName, 20),
      value: u.employeeId,
    }));

    setUserOptions((prev) =>
      params.PageNumber === 1 ? [...newOptions] : [...prev, ...newOptions],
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

    const truncateText = (text: string, maxLength: number = 30) => {
      if (!text) return text;
      return text?.length > maxLength
        ? `${text.substring(0, maxLength)}...`
        : text;
    };

    const newOptions = data.list.map((u) => ({
      label: truncateText(u.employeeName, 20),
      value: u.employeeId,
    }));

    setEmployeeOptions((prev) => {
      if (params.PageNumber === 1) {
        return applyUsageOrder(
          localStoragesName.employeeSelectUsageKey,
          newOptions,
        );
      }

      const existingValues = new Set(prev.map((o) => String(o.value)));

      return [
        ...prev,
        ...newOptions.filter((o) => !existingValues.has(String(o.value))),
      ];
    });

    return data;
  };

  const handleEmployeesChange = (
    newValue: IAutoCompleteUIOptions<string, number>[],
  ) => {
    registerOptionUsage(
      localStoragesName.employeeSelectUsageKey,
      newValue,
      employees,
    );
    setEmployees(newValue);
  };

  const loadCustomerOptions = async (
    params: ILoadMoreParams,
    signal?: AbortSignal,
  ) => {
    const { data } = await getCustomersSelectList(
      {
        Q: params.searchedValue,
        PageNumber: params.PageNumber,
        PageSize: params.PageSize,
      },
      { signal },
    );
    if (!data) return;

    const newOptions = data.list.map((c) => ({
      label: c.name,
      value: c.id,
      picture: c.picture?.startsWith("/") ? c.picture : null,
    }));

    setCustomerOptions((prev) =>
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

    const newOptions = data.list.map((d) => ({
      label: d.name,
      value: d.id,
    }));

    setTaskLabelOptions((prev) =>
      params.PageNumber === 1 ? [...newOptions] : [...prev, ...newOptions],
    );

    return data;
  };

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

  const handleCopy = async (
    e: React.MouseEvent<HTMLButtonElement, MouseEvent>,
    task: IGetTasksResponse["list"][number],
  ) => {
    e.stopPropagation();

    const baseUrl = window.location.origin;
    const taskLink = `${baseUrl}${AdminRoutes.Tasks}/${task.code}`;
    const taskTypeLabel = TaskTypesLabel[task.type] ?? "-";

    let text = `${taskTypeLabel} ${toPersianDigits(task.code)} : ${task.title}`;
    if (task.customerName?.length > 0) {
      text += `\n مشتری: ${task.customerName.join("، ")}`;
    }
    text += `\n اولویت تسک : ${PriorityLabel[task.priority]}`;
    text += `\n نام محصول: ${task.taskBoardName}`;
    text += `\n انجام دهنده: مهندس ${task.employeeName}`;
    text += `\n لینک تسک: ${taskLink}`;

    const { isSuccess } = await copyToClipboard(text);
    if (isSuccess) toast.success("اطلاعات تسک کپی شد");
    else toast.error("کپی اطلاعات با خطا مواجه شد");
  };

  const handleSearch = () => {
    setPageNumber(1);
    handlePersistParams();
    getTasksList({});
  };

  const hexToRgba = (hex: string, alpha: number) => {
    const h = hex?.replace("#", "");
    const bigint = parseInt(h, 16);
    const r = (bigint >> 16) & 255;
    const g = (bigint >> 8) & 255;
    const b = bigint & 255;
    return `rgba(${r}, ${g}, ${b}, ${alpha})`;
  };

  useEffect(() => {
    if (location.pathname === AdminRoutes.Tasks)
      getTasksList({
        employeeIds: storedParams?.employeeIdFilter
          ? [storedParams?.employeeIdFilter]
          : undefined,
        taskStatus: storedParams?.taskStatusFilter
          ? [storedParams?.taskStatusFilter]
          : undefined,
      });
  }, [pageNumber, pageSize, location.pathname]);

  const completedTasksColumns: IColumn<IGetTasksResponse["list"][number]>[] = [
    {
      key: "code",
      dataIndex: "code",
      title: "کد",
      width: 80,
      render: (v, r) => (
        <ButtonUI
          onClick={(e) => handleCopy(e, r)}
          className="!shadow-none !bg-transparent !min-w-fit !text-slate-700 !rounded-full !p-1 !m-0r text-xs!"
        >
          {toPersianDigits(v)}
        </ButtonUI>
      ),
    },
    {
      key: "title",
      dataIndex: "title",
      title: "عنوان",
      width: 350,
      render: (v, r) => (
        <button
          type="button"
          className="hover:underline cursor-pointer flex items-center justify-center gap-2 w-full relative pr-5 text-primary-dark"
          onClick={() => {
            const path = `${AdminRoutes.Tasks}/${r.code}`;
            const exist = tabItems.find((t) => t.path === path);
            if (!exist) {
              onNavigate({
                title: `${AdminRoutesLabel[AdminRoutes.EditTask]} ${v}`,
                path,
              });
            } else {
              navigate(path);
            }
          }}
        >
          <TooltipUI title={TaskTypesLabel[r.type]}>
            <span className="absolute right-0">{TaskTypesIcons[r.type]}</span>
          </TooltipUI>
          <PopoverCol
            title={v}
            maxLengthValue={70}
            className="w-full text-xs"
          />
        </button>
      ),
    },
    {
      key: "taskStatus",
      dataIndex: "taskStatus",
      title: "وضعیت",
      width: 120,
      render: (v: TaskStatus) => {
        const backgroundColor = TaskStatusColor[v];
        if (!backgroundColor)
          return (
            <div className="flex items-center justify-center">
              <p className="size-3.5 rounded-full bg-gray-400" />
            </div>
          );

        return (
          <div className="flex items-center justify-center gap-2">
            <p className="size-3.5 rounded-full" style={{ backgroundColor }} />
          </div>
        );
      },
    },
    {
      key: "priority",
      dataIndex: "priority",
      title: "اولویت",
      disabled: isLoading,
      queryDisplayText: priorities?.length,
      searchComponent: (
        <AutocompleteMultipleUI
          disabled={isLoading}
          fullWidth
          label="اولویت"
          selectOption={priorityOptions}
          value={priorities}
          onChange={setPriorities}
          maxTagsToShow={1}
        />
      ),
      width: 70,
      onSearch: handleSearch,
      render: (v: Priority) => (
        <div className="flex justify-center items-center">
          <div
            style={{
              backgroundColor: hexToRgba(priorityColors[v], 0.3),
              color: priorityColors[v],
            }}
            className="rounded-lg text-xs w-16 py-0.5"
          >
            {PriorityLabel[v]}
          </div>
        </div>
      ),
    },
    {
      key: "taskBoardName",
      dataIndex: "taskBoardName",
      title: "نام محصول",
      width: 170,
      queryDisplayText: taskBoard?.length,
      onSearch: handleSearch,
      searchComponent: (
        <AutocompleteMultipleUI
          disabled={isLoading}
          fullWidth
          label="نام محصول"
          selectOption={taskBoardOptions}
          value={taskBoard}
          onChange={(newValue) => {
            const safeValue = Array.isArray(newValue) ? newValue : [];
            setTaskBoard(safeValue);
          }}
          maxTagsToShow={2}
          onLoadMore={loadTaskBoardOptions}
        />
      ),
      render: (v) => <span className="text-xs">{v}</span>,
    },
    {
      key: "creatorName",
      dataIndex: "creatorName",
      title: "ایجاد کننده",
      disabled: isLoading,
      width: 170,
      queryDisplayText: users?.length,
      searchComponent: (
        <AutocompleteMultipleUI
          disabled={isLoading}
          fullWidth
          label="کاربر ایجاد کننده"
          selectOption={userOptions}
          value={users}
          onChange={setUsers}
          onLoadMore={loadUserOptions}
          maxTagsToShow={1}
        />
      ),
      onSearch: handleSearch,
      render: (v) => (
        <PopoverCol title={v ?? "-"} maxLengthValue={25} className="text-xs" />
      ),
    },
    {
      key: "doneDate",
      dataIndex: "doneDate",
      title: "تاریخ انجام",
      width: 120,
      render: (v) => {
        return v ? (
          <span className="text-xs">{toPersianDateWithDigits(v)}</span>
        ) : (
          <span className="text-xs">-</span>
        );
      },
    },
    {
      key: "employeeName",
      dataIndex: "employeeName",
      title: "انجام دهنده",
      width: 170,
      disabled: isLoading,
      queryDisplayText: employees?.length,
      searchComponent:
        taskFilter !== TaskFilterType.Mine ? (
          <AutocompleteMultipleUI
            disabled={isLoading}
            fullWidth
            label="کارمند"
            selectOption={employeeOptions}
            value={employees}
            onChange={handleEmployeesChange}
            onLoadMore={loadEmployeeOptions}
            maxTagsToShow={1}
            fontSize="13px !important"
          />
        ) : null,
      onSearch: handleSearch,
      render: (v) => (
        <PopoverCol title={v ?? "-"} maxLengthValue={25} className="text-xs" />
      ),
    },
    {
      key: "customerName",
      dataIndex: "customerName",
      title: "مشتری",
      width: 120,
      disabled: isLoading,
      queryDisplayText: customers?.length,
      searchComponent: (
        <AutocompleteMultipleUI
          disabled={isLoading}
          fullWidth
          label="مشتری"
          selectOption={customerOptions}
          value={customers}
          onChange={setCustomers}
          onLoadMore={loadCustomerOptions}
          maxTagsToShow={1}
        />
      ),
      onSearch: handleSearch,
      render: (v: string[]) => (
        <PopoverCol
          title={v?.length > 0 ? v.join("، ") : "-"}
          maxLengthValue={25}
          className="text-xs"
        />
      ),
    },
  ];

  const defaultColumns: IColumn<IGetTasksResponse["list"][number]>[] = [
    {
      key: "code",
      dataIndex: "code",
      title: "کد",
      width: 60,
      render: (v, r) => (
        <ButtonUI
          onClick={(e) => handleCopy(e, r)}
          className="!shadow-none !bg-transparent !min-w-fit !text-slate-700 !rounded-full !p-1 !m-0 text-xs!"
        >
          {toPersianDigits(v)}
        </ButtonUI>
      ),
    },
    {
      key: "type",
      dataIndex: "type",
      title: "نوع",
      width: 60,
      disabled: isLoading,
      queryDisplayText: taskTypes?.length,
      searchComponent: (
        <AutocompleteMultipleUI
          disabled={isLoading}
          fullWidth
          label="نوع تسک"
          selectOption={taskTypeOptions}
          value={taskTypes}
          onChange={setTaskTypes}
          maxTagsToShow={1}
          fontSize="13px !important"
        />
      ),
      render: (_, r) => (
        <TooltipUI title={TaskTypesLabel[r.type]}>
          <span className="flex justify-center items-center">
            {TaskTypesIcons[r.type]}
          </span>
        </TooltipUI>
      ),
      onSearch: handleSearch,
    },
    {
      key: "title",
      dataIndex: "title",
      title: "عنوان",
      width: 450,
      render: (v, r) => (
        <button
          type="button"
          className="hover:underline cursor-pointer flex items-center justify-center gap-2 w-full relative pr-5 text-primary-dark text-xs"
          onClick={() => {
            const path = `${AdminRoutes.Tasks}/${r.code}`;
            const exist = tabItems.find((t) => t.path === path);
            if (!exist) {
              onNavigate({
                title: `${AdminRoutesLabel[AdminRoutes.EditTask]} ${v}`,
                path,
              });
            } else {
              navigate(path);
            }
          }}
        >
          <PopoverCol title={v} maxLengthValue={70} className="w-full" />
        </button>
      ),
    },
    {
      key: "taskStatus",
      dataIndex: "taskStatus",
      title: "وضعیت",
      width: 70,
      disabled: isLoading,
      queryDisplayText: taskStatus?.length,
      searchComponent: (
        <AutocompleteMultipleUI
          disabled={isLoading}
          fullWidth
          label="وضعیت"
          selectOption={taskStatusOptions}
          value={taskStatus}
          onChange={setTaskStatus}
          maxTagsToShow={1}
          fontSize="13px !important"
        />
      ),
      onSearch: handleSearch,
      render: (v: TaskStatus) => {
        const backgroundColor = TaskStatusColor[v];
        if (!backgroundColor)
          return (
            <div className="flex items-center justify-center">
              <p className="size-3.5 rounded-full bg-gray-400" />
            </div>
          );

        return (
          <div className="flex items-center justify-center">
            <p className="size-3.5 rounded-full" style={{ backgroundColor }} />
          </div>
        );
      },
    },
    {
      key: "hasFileAttachment",
      dataIndex: "hasFileAttachment",
      title: "پیوست",
      width: 60,
      render: (v: boolean) =>
        v ? (
          <ICONS.Paperclip className="mx-auto text-gray-400" size={16} />
        ) : (
          "-"
        ),
    },

    {
      key: "createDate",
      dataIndex: "createDate",
      title: "تاریخ ایجاد",
      disabled: isLoading,
      width: 70,
      render: (v) => {
        return v ? (
          <span className="text-xs">{toPersianDateWithDigits(v)}</span>
        ) : (
          "-"
        );
      },
    },
    {
      key: "priority",
      dataIndex: "priority",
      title: "اولویت",
      disabled: isLoading,
      queryDisplayText: priorities?.length,
      searchComponent: (
        <AutocompleteMultipleUI
          disabled={isLoading}
          fullWidth
          label="اولویت"
          selectOption={priorityOptions}
          value={priorities}
          onChange={setPriorities}
          maxTagsToShow={1}
          fontSize="13px !important"
        />
      ),
      width: 100,
      onSearch: handleSearch,
      render: (v: Priority) => (
        <div className="flex justify-center items-center">
          <div
            style={{
              backgroundColor: hexToRgba(priorityColors[v], 0.3),
              color: priorityColors[v],
            }}
            className="rounded-lg text-xs w-16 py-0.5"
          >
            {PriorityLabel[v]}
          </div>
        </div>
      ),
    },
    {
      key: "taskBoardName",
      dataIndex: "taskBoardName",
      title: "نام محصول",
      width: 170,
      queryDisplayText: taskBoard?.length,
      onSearch: handleSearch,
      searchComponent: (
        <AutocompleteMultipleUI
          disabled={isLoading}
          fullWidth
          label="نام محصول"
          selectOption={taskBoardOptions}
          value={taskBoard}
          onChange={(newValue) => {
            const safeValue = Array.isArray(newValue) ? newValue : [];
            setTaskBoard(safeValue);
          }}
          maxTagsToShow={1}
          onLoadMore={loadTaskBoardOptions}
          fontSize="13px !important"
        />
      ),
      render: (v) => (v ? <span className="text-xs">{v}</span> : "-"),
    },
    {
      key: "creatorName",
      dataIndex: "creatorName",
      title: "ایجاد کننده",
      disabled: isLoading,
      width: 170,
      queryDisplayText: users?.length,
      searchComponent: (
        <AutocompleteMultipleUI
          disabled={isLoading}
          fullWidth
          label="کاربر ایجاد کننده"
          selectOption={userOptions}
          value={users}
          onChange={setUsers}
          onLoadMore={loadUserOptions}
          maxTagsToShow={1}
          fontSize="13px !important"
        />
      ),
      onSearch: handleSearch,
      render: (v) => (
        <PopoverCol title={v ?? "-"} maxLengthValue={25} className="text-xs" />
      ),
    },
    {
      key: "employeeName",
      dataIndex: "employeeName",
      title: "انجام دهنده",
      width: 170,
      disabled: isLoading,
      queryDisplayText: employees?.length,
      searchComponent:
        taskFilter !== TaskFilterType.Mine ? (
          <AutocompleteMultipleUI
            disabled={isLoading}
            fullWidth
            label="کارمند"
            selectOption={employeeOptions}
            value={employees}
            onChange={handleEmployeesChange}
            onLoadMore={loadEmployeeOptions}
            maxTagsToShow={1}
            fontSize="13px !important"
          />
        ) : null,
      onSearch: handleSearch,
      render: (v) => (
        <PopoverCol title={v ?? "-"} maxLengthValue={30} className="text-xs" />
      ),
    },
    {
      key: "customerName",
      dataIndex: "customerName",
      title: "مشتری",
      width: 120,
      disabled: isLoading,
      queryDisplayText: customers?.length,
      searchComponent: (
        <AutocompleteMultipleUI
          disabled={isLoading}
          fullWidth
          label="مشتری"
          selectOption={customerOptions}
          value={customers}
          onChange={setCustomers}
          onLoadMore={loadCustomerOptions}
          maxTagsToShow={1}
          fontSize="13px !important"
        />
      ),
      onSearch: handleSearch,
      render: (v: string[]) => (
        <PopoverCol
          title={v?.length > 0 ? v.join("، ") : "-"}
          maxLengthValue={25}
          className="text-xs"
        />
      ),
    },
    {
      key: "lables",
      dataIndex: "lables",
      title: "برچسب",
      width: 150,
      queryDisplayText: taskLabels?.length,
      searchComponent: (
        <AutocompleteMultipleUI
          disabled={isLoading}
          fullWidth
          label="برچسب"
          selectOption={taskLabelOptions}
          value={taskLabels}
          onChange={setTaskLabels}
          onLoadMore={loadTaskLabelOptions}
          maxTagsToShow={1}
          fontSize="13px !important"
        />
      ),
      onSearch: handleSearch,
      render: (v: { id: number; name: string }[]) => (
        <PopoverCol
          title={v ? v.map((v) => v.name).join(", ") : "-"}
          maxLengthValue={25}
          className="text-xs"
        />
      ),
    },
  ];

  const currentColumns =
    taskFilter === TaskFilterType.Done ? completedTasksColumns : defaultColumns;

  return (
    <div className="h-full">
      <MuiTable
        loading={isLoading}
        rowKey="id"
        columns={currentColumns}
        selectedRow={selectedTask}
        data={tasksList?.list ?? []}
        pageNumber={tasksList?.pagination.pageNumber}
        totalPages={tasksList?.pagination.totalPages}
        totalCount={tasksList?.pagination.totalCount}
        pageSize={tasksList?.pagination.pageSize}
        onClick={setSelectedTask}
        onPaginationLoad={(pn, ps) => {
          setPageNumber(pn + 1);
          setPageSize(ps);
        }}
      />
    </div>
  );
};
