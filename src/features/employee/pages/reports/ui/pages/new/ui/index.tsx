/* eslint-disable react-hooks/refs */
import { useCallback, useRef, useState } from "react";
import { MenuItem } from "@mui/material";
import { useLocation, useNavigate } from "react-router-dom";
import type {
  Day,
  DayRange,
} from "@hassanmojab/react-modern-calendar-datepicker";
import moment from "jalali-moment";

import type { IResBase } from "@/app/config/intereptor/base";
import { useTabCtx } from "@/app/providers/tabProvider/hooks";
import { useAppSelector } from "@/app/store/hooks/useAppSelector";
import { useAbortableCall } from "@/shared/hooks/useAbortableCall";
import { cn } from "@/shared/lib";
import { toPersianDigits } from "@/shared/lib/helper/dateTimeHelper";
import { numberCheck } from "@/shared/lib/helper/numberCheck";
import { ICONS } from "@/shared/constants/icons";
import type { ILoadMoreParams } from "@/shared/constants/types";
import Container from "@/shared/modules/container";
import { getProductsSelectList } from "@/shared/services";
import LatestTasksPanel from "@/shared/modules/tasks/pages/new/ui/components/latestTasksPanel";
import { AutocompleteUI } from "@/shared/ui/autoCompleteUI";
import type { IAutoCompleteUIOptions } from "@/shared/ui/autoCompleteUI";
import { ButtonUI } from "@/shared/ui/buttonUI";
import { DialogUI } from "@/shared/ui/dialogUI";
import { SelectFieldUI } from "@/shared/ui/selectFieldUI";
import { TextFieldUI } from "@/shared/ui/textFieldUI";
import toast from "@/shared/ui/toast";

import {
  createDailyReport,
  createDailyReportAndTransferToManager,
  getTaskSprintList,
} from "../../../../services";
import type {
  ICreateDailyReportBackupItem,
  ICreateDailyReportBody,
  ICreateDailyReportTaskItem,
} from "../../../../services";
import { useReportEnumCatalog } from "../../../hooks/useReportEnumCatalog";
import { DAILY_REPORT_CREATED_EVENT } from "../../../utils/employeeReportUtils";
import type { IEnumOption, ReportEnumValue } from "../../../utils/reportUtils";
import { TextAreaUI } from "@/shared/ui/textAreaUI";

type AutocompleteOption = IAutoCompleteUIOptions<
  string,
  string | number,
  string | number
>;

interface BackupDraft {
  key: string;
  product: AutocompleteOption | null;
  backupType: ReportEnumValue | "";
  backupLocationType: ReportEnumValue | "";
  backupStatusType: ReportEnumValue | "";
  description: string;
}

interface TaskDraft {
  key: string;
  taskSprint: AutocompleteOption | null;
  taskTime: string;
  actualTime: string;
  description: string;
  dateRange: DayRange;
  options: AutocompleteOption[];
}

interface EnumFieldProps {
  label: string;
  options: IEnumOption[];
  value: ReportEnumValue | "";
  error?: string;
  disabled?: boolean;
  className?: string;
  onChange: (value: ReportEnumValue | "") => void;
}

const INITIAL_BACKUP_KEY = "backup-initial";

const createEmptyBackupDraft = (key: string): BackupDraft => ({
  key,
  product: null,
  backupType: "",
  backupLocationType: "",
  backupStatusType: "",
  description: "",
});

const EnumField = ({
  label,
  options,
  value,
  error,
  disabled,
  className,
  onChange,
}: EnumFieldProps) => (
  <div className={cn("space-y-1", className)}>
    <SelectFieldUI
      label={label}
      required
      value={value}
      error={!!error}
      disabled={disabled}
      onChange={(event) => onChange(event.target.value as ReportEnumValue | "")}
    >
      <MenuItem value="" disabled>
        انتخاب کنید
      </MenuItem>
      {options.map((option) => (
        <MenuItem
          key={`${typeof option.value}-${option.value}`}
          value={option.value}
        >
          {option.label}
        </MenuItem>
      ))}
    </SelectFieldUI>
    {error && <p className="text-[11px] text-rose-500">{error}</p>}
  </div>
);

const normalizeEnumInput = (value: ReportEnumValue | ""): number | null => {
  if (value === "" || value === null || value === undefined) return null;
  if (typeof value === "number") return Number.isFinite(value) ? value : null;

  const trimmed = value.trim();
  if (!trimmed) return null;
  if (/^-?\d+$/.test(trimmed)) return Number(trimmed);
  return null;
};

const extractListPayload = (response: any) => {
  const container = response?.value ?? response?.data ?? response ?? {};
  const list = Array.isArray(container?.list) ? container.list : [];
  const pagination = container?.pagination ?? {};

  return {
    list,
    pagination: {
      totalCount: Number(pagination?.totalCount ?? list.length) || 0,
      totalPages: Number(pagination?.totalPages ?? 1) || 1,
      pageNumber: Number(pagination?.pageNumber ?? 1) || 1,
      pageSize: Number(pagination?.pageSize ?? list.length ?? 10) || 10,
    },
  };
};

const dayToDateTime = (
  day: Day | null | undefined,
  edge: "start" | "end",
): string | undefined => {
  if (!day) return undefined;

  const m = moment(`${day.year}/${day.month}/${day.day}`, "jYYYY/jM/jD");
  if (!m.isValid()) return undefined;

  return edge === "start"
    ? m.startOf("day").toISOString()
    : m.endOf("day").toISOString();
};

const dateRangeKey = (range: DayRange): string =>
  `${dayToDateTime(range.from, "start") ?? ""}-${dayToDateTime(range.to, "end") ?? ""}`;

const NewDailyReportPage = () => {
  const catalog = useReportEnumCatalog();
  const { userInfo } = useAppSelector((s) => s.user);
  const employeeId = userInfo?.employeeId;
  const location = useLocation();
  const navigate = useNavigate();
  const {
    states: { tabItems },
    handlers: { onCloseTab },
  } = useTabCtx();

  const keyCounterRef = useRef(0);
  const createKey = (prefix: string) => {
    keyCounterRef.current += 1;
    return `${prefix}-${keyCounterRef.current}`;
  };

  const createEmptyTaskDraft = (): TaskDraft => ({
    key: createKey("task"),
    taskSprint: null,
    taskTime: "",
    actualTime: "",
    description: "",
    dateRange: { from: null, to: null },
    options: [],
  });

  const [backupRows, setBackupRows] = useState<BackupDraft[]>([
    createEmptyBackupDraft(INITIAL_BACKUP_KEY),
  ]);
  const [taskRows, setTaskRows] = useState<TaskDraft[]>(() => [
    createEmptyTaskDraft(),
  ]);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [formError, setFormError] = useState("");
  const [submitMode, setSubmitMode] = useState<"draft" | "transfer" | null>(
    null,
  );
  const [descriptionTarget, setDescriptionTarget] = useState<{
    kind: "backup" | "task";
    key: string;
  } | null>(null);

  const [productOptions, setProductOptions] = useState<AutocompleteOption[]>(
    [],
  );
  const selectedProductsRef = useRef<Map<string, AutocompleteOption>>(
    new Map(),
  );

  const mergeOptions = (
    fetched: AutocompleteOption[],
    selected: AutocompleteOption[],
    isFirstPage: boolean,
    setter: (
      updater: (prev: AutocompleteOption[]) => AutocompleteOption[],
    ) => void,
  ) => {
    setter((prev) => {
      const base = isFirstPage ? [] : prev;
      const existing = new Set(base.map((option) => option.value));
      const merged = [...base];

      const addUnique = (option: AutocompleteOption) => {
        if (existing.has(option.value)) return;
        existing.add(option.value);
        merged.push(option);
      };

      if (isFirstPage) selected.forEach(addUnique);
      fetched.forEach(addUnique);
      return merged;
    });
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

    mergeOptions(
      newOptions,
      Array.from(selectedProductsRef.current.values()),
      params.PageNumber === 1,
      setProductOptions,
    );

    return data;
  };

  const loadTaskOptions = async (
    rowKey: string,
    dateRange: DayRange,
    params: ILoadMoreParams,
    signal?: AbortSignal,
  ) => {
    const response = await getTaskSprintList(
      {
        EmployeeId: employeeId ?? undefined,
        StartAt: dayToDateTime(dateRange.from, "start"),
        EndAt: dayToDateTime(dateRange.to, "end"),
        pageNumber: params.PageNumber,
        pageSize: params.PageSize,
      },
      { signal },
    );

    const payload = extractListPayload(response);
    const newOptions: AutocompleteOption[] = payload.list
      .filter((item: any) => item && typeof item === "object")
      .map((item: any) => ({
        label: `#${item.taskCode ?? ""} - ${item.taskTitle ?? ""}`.trim(),
        value: item.id,
        extraData: item.time ?? undefined,
      }));

    setTaskRows((prev) =>
      prev.map((row) => {
        if (row.key !== rowKey) return row;

        const base = params.PageNumber === 1 ? [] : row.options;
        const existing = new Set(base.map((option) => option.value));
        const merged = [...base];

        const addUnique = (option: AutocompleteOption) => {
          if (existing.has(option.value)) return;
          existing.add(option.value);
          merged.push(option);
        };

        if (params.PageNumber === 1 && row.taskSprint) {
          addUnique(row.taskSprint);
        }
        newOptions.forEach(addUnique);

        return { ...row, options: merged };
      }),
    );

    return payload;
  };

  const updateBackupRow = (key: string, patch: Partial<BackupDraft>) => {
    setBackupRows((prev) =>
      prev.map((row) => (row.key === key ? { ...row, ...patch } : row)),
    );
  };

  const updateTaskRow = (key: string, patch: Partial<TaskDraft>) => {
    setTaskRows((prev) =>
      prev.map((row) => (row.key === key ? { ...row, ...patch } : row)),
    );
  };

  const clearError = (key: string) => {
    setErrors((prev) => {
      if (!prev[key]) return prev;
      const next = { ...prev };
      delete next[key];
      return next;
    });
    if (formError) setFormError("");
  };

  const addBackupRow = () => {
    if (backupRows.length > 0) return;
    clearError("__form");
    setBackupRows([createEmptyBackupDraft(INITIAL_BACKUP_KEY)]);
  };

  const addTaskRow = () => {
    clearError("__form");
    setTaskRows((prev) => [...prev, createEmptyTaskDraft()]);
  };

  const removeTaskRow = (key: string) => {
    setTaskRows((prev) => prev.filter((row) => row.key !== key));
    setDescriptionTarget((prev) =>
      prev?.kind === "task" && prev.key === key ? null : prev,
    );
  };

  const resetForm = useCallback(() => {
    selectedProductsRef.current.clear();
    setBackupRows([createEmptyBackupDraft(INITIAL_BACKUP_KEY)]);
    setTaskRows([createEmptyTaskDraft()]);
    setErrors({});
    setFormError("");
    setSubmitMode(null);
    setDescriptionTarget(null);
  }, []);

  const currentPath = `${location.pathname}${location.search}`;

  const closePage = useCallback(() => {
    const hasTab = tabItems.some((tab) => tab.path === currentPath);
    if (hasTab) {
      onCloseTab(currentPath);
    } else {
      navigate("/reports", { replace: true });
    }
  }, [currentPath, navigate, onCloseTab, tabItems]);

  const submitCreate = useCallback(
    async (
      values: { body: ICreateDailyReportBody; mode: "draft" | "transfer" },
      { signal }: { signal: AbortSignal },
    ) =>
      values.mode === "transfer"
        ? createDailyReportAndTransferToManager(values.body, { signal })
        : createDailyReport(values.body, { signal }),
    [],
  );

  const onCreateSuccess = useCallback(
    (res: IResBase<any>) => {
      const message =
        (res as any)?.messages?.[0] ||
        res?.message ||
        (typeof res?.data === "string" ? res.data : null);
      toast.success(message || "گزارش روزانه با موفقیت ثبت شد");
      window.dispatchEvent(new Event(DAILY_REPORT_CREATED_EVENT));
      resetForm();
      closePage();
    },
    [closePage, resetForm],
  );

  const onCreateError = useCallback((error: unknown) => {
    setSubmitMode(null);
    console.error("ERROR_IN_CREATE_DAILY_REPORT", error);
  }, []);

  const { isPending, onSubmit: submit } = useAbortableCall(
    submitCreate,
    onCreateSuccess,
    onCreateError,
  );

  const handleSubmit = (mode: "draft" | "transfer" = "draft") => {
    if (isPending) return;

    const nextErrors: Record<string, string> = {};
    const backupPayload: ICreateDailyReportBackupItem[] = [];
    const taskPayload: ICreateDailyReportTaskItem[] = [];

    backupRows.forEach((row) => {
      const backupType = normalizeEnumInput(row.backupType);
      const backupLocationType = normalizeEnumInput(row.backupLocationType);
      const backupStatusType = normalizeEnumInput(row.backupStatusType);

      // ردیف بک‌آپ کاملاً خالی اختیاری است و اعتبارسنجی نمی‌شود
      const isBackupRowEmpty =
        !row.product &&
        backupType === null &&
        backupLocationType === null &&
        backupStatusType === null &&
        !row.description.trim();
      if (isBackupRowEmpty) return;

      if (!row.product)
        nextErrors[`${row.key}:productId`] = "انتخاب محصول الزامی است";
      if (backupType === null)
        nextErrors[`${row.key}:backupType`] = "نوع بک‌آپ را مشخص کنید";
      if (backupLocationType === null)
        nextErrors[`${row.key}:backupLocationType`] =
          "محل ذخیره‌سازی را مشخص کنید";
      if (backupStatusType === null)
        nextErrors[`${row.key}:backupStatusType`] = "وضعیت بک‌آپ را مشخص کنید";

      if (
        row.product &&
        backupType !== null &&
        backupLocationType !== null &&
        backupStatusType !== null
      ) {
        const trimmedDescription = row.description.trim();
        backupPayload.push({
          productId: row.product.value,
          backupType,
          backupLocationType,
          backupStatusType,
          description: trimmedDescription ? trimmedDescription : null,
        });
      }
    });

    taskRows.forEach((row) => {
      if (!row.taskSprint)
        nextErrors[`${row.key}:taskSprintId`] = "انتخاب تسک الزامی است";

      if (row.taskSprint) {
        const trimmedDescription = row.description.trim();
        taskPayload.push({
          taskSprintId: row.taskSprint.value,
          actualTime: row.actualTime ? Number(row.actualTime) : null,
          description: trimmedDescription ? trimmedDescription : null,
        });
      }
    });

    if (backupRows.length + taskRows.length === 0) {
      nextErrors.__form = "حداقل یک گزارش بک‌آپ یا تسک اضافه کنید";
    }

    setErrors(nextErrors);
    setFormError(nextErrors.__form ?? "");

    if (Object.keys(nextErrors).length > 0) {
      setSubmitMode(null);
      return;
    }

    setSubmitMode(mode);
    submit({
      body: { backupReports: backupPayload, taskReports: taskPayload },
      mode,
    });
  };

  return (
    <Container className="h-full overflow-hidden">
      <div className="flex h-full min-h-0 flex-col gap-2">
        <div className="flex shrink-0 flex-wrap items-center justify-between gap-2 rounded-lg bg-white px-3 py-2 shadow-sm">
          <div className="flex items-center gap-2.5">
            <span className="flex size-9 items-center justify-center rounded-xl bg-primary/10 text-primary-dark">
              <ICONS.History className="size-5" />
            </span>
            <div>
              <h1 className="text-sm font-bold text-slate-700">
                ثبت گزارش روزانه
              </h1>
              <p className="text-[11px] text-slate-400">
                گزارش بک‌آپ‌گیری و تسک‌های انجام‌شده را ثبت کنید.
              </p>
            </div>
          </div>
        </div>

        <div className="grid min-h-0 flex-1 grid-cols-1 gap-3 overflow-y-auto lg:grid-cols-[18.5fr_6.5fr] lg:grid-rows-1 lg:overflow-hidden">
          <form
            noValidate
            onSubmit={(event) => {
              event.preventDefault();
              handleSubmit("draft");
            }}
            className="flex min-h-0 min-w-0 flex-col overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm"
          >
            <div className="min-h-0 flex-1 overflow-y-auto bg-slate-50/60 p-3 sm:p-4">
              <div className="flex flex-col gap-4">
                <section className="flex flex-col overflow-hidden rounded-xl border border-slate-200 bg-white">
                  <header className="flex shrink-0 flex-wrap items-center justify-between gap-2 border-b border-slate-100 px-3 py-2.5">
                    <div className="flex items-center gap-2">
                      <span className="flex size-8 items-center justify-center rounded-lg bg-sky-50 text-sky-600">
                        <ICONS.History className="size-4" />
                      </span>
                      <h3 className="text-sm font-bold text-slate-700">
                        گزارش بکاپ‌گیری
                      </h3>
                    </div>
                    {backupRows.length === 0 && (
                      <ButtonUI
                        type="button"
                        color="success"
                        size="small"
                        disabled={isPending}
                        onClick={addBackupRow}
                        startIcon={<ICONS.Add className="size-4" />}
                        className="!text-xs"
                      >
                        افزودن بک‌آپ
                      </ButtonUI>
                    )}
                  </header>

                  <div className="p-3">
                    {backupRows.length === 0 ? (
                      <div className="flex h-full min-h-[140px] flex-col items-center justify-center gap-1.5 rounded-xl border border-dashed border-slate-200 bg-slate-50/40 px-3 py-5 text-center">
                        <ICONS.ServerCrash className="size-5 text-slate-300" />
                        <p className="text-[11px] text-slate-400">
                          گزارش بک‌آپی اضافه نشده است.
                        </p>
                      </div>
                    ) : (
                      <div className="space-y-2.5">
                        {backupRows.map((row, index) => (
                          <div
                            key={row.key}
                            className="rounded-lg border border-slate-200 bg-slate-50/50 p-3"
                          >
                            <div className="mb-2.5 flex items-center justify-between gap-2">
                              <div className="flex items-center gap-1.5">
                                <span className="flex size-5 items-center justify-center rounded-md bg-sky-100 text-[10px] font-bold text-sky-600">
                                  {toPersianDigits(index + 1)}
                                </span>
                                <span className="text-[11px] font-semibold text-slate-500">
                                  بک‌آپ
                                </span>
                              </div>
                              <div className="flex items-center gap-1">
                                <ButtonUI
                                  type="button"
                                  color="info"
                                  size="small"
                                  disabled={isPending}
                                  onClick={() =>
                                    setDescriptionTarget({
                                      kind: "backup",
                                      key: row.key,
                                    })
                                  }
                                  className="!text-[11px]"
                                >
                                  توضیحات
                                </ButtonUI>
                              </div>
                            </div>

                            <div className="grid grid-cols-1 gap-3 md:grid-cols-12">
                              <div className="space-y-1 md:col-span-3">
                                <AutocompleteUI
                                  fullWidth
                                  required
                                  disabled={isPending}
                                  label="محصول"
                                  selectOption={productOptions}
                                  value={row.product}
                                  error={!!errors[`${row.key}:productId`]}
                                  onLoadMore={loadProductOptions}
                                  onChange={(option) => {
                                    if (option) {
                                      selectedProductsRef.current.set(
                                        row.key,
                                        option,
                                      );
                                    } else {
                                      selectedProductsRef.current.delete(
                                        row.key,
                                      );
                                    }
                                    updateBackupRow(row.key, {
                                      product: option,
                                    });
                                    clearError(`${row.key}:productId`);
                                  }}
                                />
                                {errors[`${row.key}:productId`] && (
                                  <p className="text-[11px] text-rose-500">
                                    {errors[`${row.key}:productId`]}
                                  </p>
                                )}
                              </div>

                              <EnumField
                                className="md:col-span-3"
                                label="نوع بک‌آپ"
                                options={catalog.backupTypes}
                                value={row.backupType}
                                error={errors[`${row.key}:backupType`]}
                                disabled={isPending}
                                onChange={(value) => {
                                  updateBackupRow(row.key, {
                                    backupType: value,
                                  });
                                  clearError(`${row.key}:backupType`);
                                }}
                              />
                              <EnumField
                                className="md:col-span-3"
                                label="محل ذخیره‌سازی"
                                options={catalog.backupLocations}
                                value={row.backupLocationType}
                                error={errors[`${row.key}:backupLocationType`]}
                                disabled={isPending}
                                onChange={(value) => {
                                  updateBackupRow(row.key, {
                                    backupLocationType: value,
                                  });
                                  clearError(`${row.key}:backupLocationType`);
                                }}
                              />
                              <EnumField
                                className="md:col-span-3"
                                label="وضعیت بک‌آپ"
                                options={catalog.backupStatuses}
                                value={row.backupStatusType}
                                error={errors[`${row.key}:backupStatusType`]}
                                disabled={isPending}
                                onChange={(value) => {
                                  updateBackupRow(row.key, {
                                    backupStatusType: value,
                                  });
                                  clearError(`${row.key}:backupStatusType`);
                                }}
                              />
                            </div>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                </section>

                <section className="flex flex-col rounded-xl border border-slate-200 bg-white">
                  <header className="flex shrink-0 flex-wrap items-center justify-between gap-2 border-b border-slate-100 px-3 py-2.5">
                    <div className="flex items-center gap-2">
                      <span className="flex size-8 items-center justify-center rounded-lg bg-amber-50 text-amber-600">
                        <ICONS.Task className="size-4" />
                      </span>
                      <h3 className="text-sm font-bold text-slate-700">
                        گزارش تسک‌ها
                      </h3>
                      <span className="rounded-full border border-slate-200 bg-slate-50 px-2 py-0.5 text-[10px] font-medium text-slate-500">
                        {toPersianDigits(taskRows.length)} مورد
                      </span>
                    </div>
                  </header>

                  <div className="p-3">
                    {taskRows.length === 0 ? (
                      <div className="flex h-full min-h-[140px] flex-col items-center justify-center gap-1.5 rounded-xl border border-dashed border-slate-200 bg-slate-50/40 px-3 py-5 text-center">
                        <ICONS.ClockCheck className="size-5 text-slate-300" />
                        <p className="text-[11px] text-slate-400">
                          گزارش تسکی اضافه نشده است.
                        </p>
                      </div>
                    ) : (
                      <div className="space-y-2.5">
                        {taskRows.map((row, index) => (
                          <div
                            key={row.key}
                            className="rounded-lg border border-slate-200 bg-slate-50/50 p-3"
                          >
                            <div className="mb-2.5 flex items-center justify-between gap-2">
                              <div className="flex items-center gap-1.5">
                                <span className="flex size-5 items-center justify-center rounded-md bg-amber-100 text-[10px] font-bold text-amber-600">
                                  {toPersianDigits(index + 1)}
                                </span>
                                <span className="text-[11px] font-semibold text-slate-500">
                                  تسک
                                </span>
                              </div>
                              <div className="flex items-center gap-1">
                                <ButtonUI
                                  type="button"
                                  color="info"
                                  size="small"
                                  disabled={isPending}
                                  onClick={() =>
                                    setDescriptionTarget({
                                      kind: "task",
                                      key: row.key,
                                    })
                                  }
                                  className="!text-[11px]"
                                >
                                  توضیحات
                                </ButtonUI>
                                <ButtonUI
                                  type="button"
                                  disabled={isPending}
                                  onClick={() => removeTaskRow(row.key)}
                                  aria-label="حذف تسک"
                                  className="!min-h-fit !min-w-fit !rounded-lg !bg-transparent !p-1.5 !shadow-none hover:!bg-rose-50"
                                >
                                  <ICONS.Remove className="size-4 text-rose-500" />
                                </ButtonUI>
                              </div>
                            </div>

                            <div className="grid grid-cols-1 gap-3 md:grid-cols-4">
                              <div className="col-span-2">
                                <AutocompleteUI
                                  key={`${row.key}-${dateRangeKey(row.dateRange)}`}
                                  fullWidth
                                  required
                                  disabled={isPending}  
                                  label="تسک"
                                  selectOption={row.options}
                                  value={row.taskSprint}
                                  error={!!errors[`${row.key}:taskSprintId`]}
                                  onLoadMore={(params, signal) =>
                                    loadTaskOptions(
                                      row.key,
                                      row.dateRange,
                                      params,
                                      signal,
                                    )
                                  }
                                  onChange={(option) => {
                                    updateTaskRow(row.key, {
                                      taskSprint: option,
                                      taskTime:
                                        option?.extraData !== undefined &&
                                        option?.extraData !== null
                                          ? String(option.extraData)
                                          : "",
                                    });
                                    clearError(`${row.key}:taskSprintId`);
                                  }}
                                />
                                {errors[`${row.key}:taskSprintId`] && (
                                  <p className="text-[11px] text-rose-500">
                                    {errors[`${row.key}:taskSprintId`]}
                                  </p>
                                )}
                              </div>

                              <div className="">
                                <TextFieldUI
                                  fullWidth
                                  disabled
                                  label="زمان تسک (دقیقه)"
                                  value={row.taskTime}
                                  slotProps={{ input: { readOnly: true } }}
                                />
                              </div>

                              <div className="">
                                <TextFieldUI
                                  fullWidth
                                  disabled={isPending}
                                  label="زمان واقعی (دقیقه)"
                                  value={row.actualTime}
                                  onChange={(value) =>
                                    numberCheck(value, (validValue) => {
                                      updateTaskRow(row.key, {
                                        actualTime: validValue,
                                      });
                                    })
                                  }
                                />
                              </div>
                            </div>
                          </div>
                        ))}
                      </div>
                    )}
                    <div className="mt-2.5 flex justify-start">
                      <ButtonUI
                        type="button"
                        color="success"
                        size="small"
                        disabled={isPending}
                        onClick={addTaskRow}
                        startIcon={<ICONS.Add className="size-4" />}
                        className="!text-xs"
                      >
                        افزودن تسک
                      </ButtonUI>
                    </div>
                  </div>
                </section>
              </div>
            </div>

            <div className="shrink-0 border-t border-slate-200 bg-white px-4 py-3">
              <div className="flex flex-col items-center gap-2">
                {formError ? (
                  <p className="w-full rounded-lg border border-rose-200 bg-rose-50 px-3 py-2 text-center text-[11px] text-rose-600">
                    {formError}
                  </p>
                ) : (
                  <p className="text-center text-[11px] text-slate-400">
                    {/* پس از تکمیل حداقل یکی از بخش‌ها، گزارش را ثبت کنید. */}
                  </p>
                )}
                <div className="flex flex-wrap items-center justify-center gap-2">
                  <ButtonUI
                    type="button"
                    loading={isPending && submitMode === "draft"}
                    disabled={isPending}
                    onClick={() => handleSubmit("draft")}
                    className="!min-w-32 !bg-gray-700 !px-7 !py-1.5 !text-sm"
                  >
                    ثبت
                  </ButtonUI>
                  <ButtonUI
                    type="button"
                    loading={isPending && submitMode === "transfer"}
                    disabled={isPending}
                    onClick={() => handleSubmit("transfer")}
                    className="!min-w-32 !bg-primary !px-7 !py-1.5 !text-sm"
                  >
                    ثبت و ارسال به مدیر
                  </ButtonUI>
                </div>
              </div>
            </div>
          </form>

          <aside className="flex min-h-0 min-w-0 flex-col overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm">
            <div className="min-h-0 flex-1 overflow-y-auto p-3">
              <LatestTasksPanel employeeId={employeeId ?? undefined} />
            </div>
          </aside>
        </div>

        <DialogUI
          open={!!descriptionTarget}
          title="توضیحات"
          maxWidth="sm"
          onClose={() => setDescriptionTarget(null)}
        >
          {(() => {
            if (!descriptionTarget) return null;

            const isBackup = descriptionTarget.kind === "backup";
            const row = isBackup
              ? backupRows.find((item) => item.key === descriptionTarget.key)
              : taskRows.find((item) => item.key === descriptionTarget.key);
            if (!row) return null;

            return (
              <div className="space-y-3 py-2">
                <TextAreaUI
                  fullWidth
                  multiline
                  minRows={4}
                  maxRows={8}
                  disabled={isPending}
                  label="توضیحات (اختیاری)"
                  value={row.description}
                  onChange={(value) => {
                    if (isBackup) {
                      updateBackupRow(row.key, { description: value });
                    } else {
                      updateTaskRow(row.key, { description: value });
                    }
                  }}
                />
                <div className="flex justify-center">
                  <ButtonUI
                    type="button"
                    onClick={() => setDescriptionTarget(null)}
                    className="!min-w-28 !bg-gray-700 !px-7 !py-1.5 !text-sm"
                  >
                    تایید
                  </ButtonUI>
                </div>
              </div>
            );
          })()}
        </DialogUI>
      </div>
    </Container>
  );
};

export default NewDailyReportPage;
