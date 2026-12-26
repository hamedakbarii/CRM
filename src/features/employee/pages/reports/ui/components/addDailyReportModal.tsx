import { useCallback, useRef, useState } from "react";
import { MenuItem } from "@mui/material";
import type { IResBase } from "@/app/config/intereptor/base";
import { useAppSelector } from "@/app/store/hooks/useAppSelector";
import { useAbortableCall } from "@/shared/hooks/useAbortableCall";
import { numberCheck } from "@/shared/lib/helper/numberCheck";
import { toPersianDigits } from "@/shared/lib/helper/dateTimeHelper";
import { getProductsSelectList } from "@/shared/services";
import type { ILoadMoreParams } from "@/shared/constants/types";
import { ICONS } from "@/shared/constants/icons";
import { AutocompleteUI } from "@/shared/ui/autoCompleteUI";
import type { IAutoCompleteUIOptions } from "@/shared/ui/autoCompleteUI";
import { ButtonUI } from "@/shared/ui/buttonUI";
import { DialogUI } from "@/shared/ui/dialogUI";
import { SelectFieldUI } from "@/shared/ui/selectFieldUI";
import { SubmitButtons } from "@/shared/ui/submitButtons";
import { TextFieldUI } from "@/shared/ui/textFieldUI";
import toast from "@/shared/ui/toast";

import { createDailyReport, getTaskSprintList } from "../../services";
import type {
  ICreateDailyReportBody,
  ICreateDailyReportBackupItem,
  ICreateDailyReportTaskItem,
} from "../../services";
import { useReportEnumCatalog } from "../hooks/useReportEnumCatalog";
import type { IEnumOption, ReportEnumValue } from "../utils/reportUtils";

interface AddDailyReportModalProps {
  onClose: () => void;
  onAdded: () => void;
}

type AutocompleteOption = IAutoCompleteUIOptions<string, string | number>;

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
  actualTime: string;
  description: string;
}

interface EnumFieldProps {
  label: string;
  options: IEnumOption[];
  value: ReportEnumValue | "";
  error?: string;
  disabled?: boolean;
  onChange: (value: ReportEnumValue | "") => void;
}

const EnumField = ({
  label,
  options,
  value,
  error,
  disabled,
  onChange,
}: EnumFieldProps) => (
  <div className="space-y-1">
    <SelectFieldUI
      label={label}
      required
      value={value}
      error={!!error}
      disabled={disabled}
      onChange={(event) =>
        onChange(event.target.value as ReportEnumValue | "")
      }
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

const normalizeEnumInput = (
  value: ReportEnumValue | "",
): number | null => {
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

export const AddDailyReportModal = ({
  onClose,
  onAdded,
}: AddDailyReportModalProps) => {
  const catalog = useReportEnumCatalog();
  const { userInfo } = useAppSelector((s) => s.user);
  const employeeId = userInfo?.employeeId;

  const keyCounterRef = useRef(0);
  const createKey = (prefix: string) => {
    keyCounterRef.current += 1;
    return `${prefix}-${keyCounterRef.current}`;
  };

  const [backupRows, setBackupRows] = useState<BackupDraft[]>([
    {
      key: "backup-initial",
      product: null,
      backupType: "",
      backupLocationType: "",
      backupStatusType: "",
      description: "",
    },
  ]);
  const [taskRows, setTaskRows] = useState<TaskDraft[]>([]);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [formError, setFormError] = useState("");

  const [productOptions, setProductOptions] = useState<AutocompleteOption[]>(
    [],
  );
  const selectedProductsRef = useRef<Map<string, AutocompleteOption>>(
    new Map(),
  );

  const [taskOptions, setTaskOptions] = useState<AutocompleteOption[]>([]);
  const selectedTasksRef = useRef<Map<string, AutocompleteOption>>(new Map());

  const mergeOptions = (
    fetched: AutocompleteOption[],
    selected: AutocompleteOption[],
    isFirstPage: boolean,
    setter: (updater: (prev: AutocompleteOption[]) => AutocompleteOption[]) => void,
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
    params: ILoadMoreParams,
    signal?: AbortSignal,
  ) => {
    const response = await getTaskSprintList(
      {
        EmployeeId: employeeId ?? undefined,
        pageNumber: params.PageNumber,
        pageSize: params.PageSize,
      },
      { signal },
    );

    const payload = extractListPayload(response);
    const newOptions: AutocompleteOption[] = payload.list
      .filter((item: any) => item && typeof item === "object")
      .map((item: any) => ({
        label: `#${item.taskCode} - ${item.taskTitle ?? ""}`.trim(),
        value: item.id,
      }));

    mergeOptions(
      newOptions,
      Array.from(selectedTasksRef.current.values()),
      params.PageNumber === 1,
      setTaskOptions,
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
    clearError("__form");
    setBackupRows((prev) => [
      ...prev,
      {
        key: createKey("backup"),
        product: null,
        backupType: "",
        backupLocationType: "",
        backupStatusType: "",
        description: "",
      },
    ]);
  };

  const removeBackupRow = (key: string) => {
    selectedProductsRef.current.delete(key);
    setBackupRows((prev) => prev.filter((row) => row.key !== key));
  };

  const addTaskRow = () => {
    clearError("__form");
    setTaskRows((prev) => [
      ...prev,
      {
        key: createKey("task"),
        taskSprint: null,
        actualTime: "",
        description: "",
      },
    ]);
  };

  const removeTaskRow = (key: string) => {
    selectedTasksRef.current.delete(key);
    setTaskRows((prev) => prev.filter((row) => row.key !== key));
  };

  const submitCreate = useCallback(
    async (
      values: ICreateDailyReportBody,
      { signal }: { signal: AbortSignal },
    ) => createDailyReport(values, { signal }),
    [],
  );

  const onCreateSuccess = useCallback(
    (res: IResBase<any>) => {
      const message =
        (res as any)?.messages?.[0] ||
        res?.message ||
        (typeof res?.data === "string" ? res.data : null);
      toast.success(message || "گزارش روزانه با موفقیت ثبت شد");
      onAdded();
      onClose();
    },
    [onAdded, onClose],
  );

  const onCreateError = useCallback((error: unknown) => {
    console.error("ERROR_IN_CREATE_DAILY_REPORT", error);
  }, []);

  const { isPending, onSubmit: submit } = useAbortableCall(
    submitCreate,
    onCreateSuccess,
    onCreateError,
  );

  const handleSubmit = (event: React.FormEvent) => {
    event.preventDefault();
    if (isPending) return;

    const nextErrors: Record<string, string> = {};
    const backupPayload: ICreateDailyReportBackupItem[] = [];
    const taskPayload: ICreateDailyReportTaskItem[] = [];

    backupRows.forEach((row) => {
      const backupType = normalizeEnumInput(row.backupType);
      const backupLocationType = normalizeEnumInput(row.backupLocationType);
      const backupStatusType = normalizeEnumInput(row.backupStatusType);

      if (!row.product)
        nextErrors[`${row.key}:productId`] = "انتخاب محصول الزامی است";
      if (backupType === null)
        nextErrors[`${row.key}:backupType`] = "نوع بک‌آپ را مشخص کنید";
      if (backupLocationType === null)
        nextErrors[`${row.key}:backupLocationType`] =
          "محل ذخیره‌سازی را مشخص کنید";
      if (backupStatusType === null)
        nextErrors[`${row.key}:backupStatusType`] =
          "وضعیت بک‌آپ را مشخص کنید";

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

    if (Object.keys(nextErrors).length > 0) return;

    submit({ backupReports: backupPayload, taskReports: taskPayload });
  };

  return (
    <DialogUI open title="ثبت گزارش روزانه" onClose={onClose} maxWidth="md">
      <form
        noValidate
        onSubmit={handleSubmit}
        className="flex flex-col gap-4 pb-1"
      >
        <section className="rounded-lg border border-slate-200 p-3">
          <header className="mb-3 flex items-center justify-between gap-2">
            <h3 className="text-sm font-bold text-slate-700">
              گزارش بکاپ‌گیری
            </h3>
            <ButtonUI
              type="button"
              variant="outlined"
              size="small"
              disabled={isPending}
              onClick={addBackupRow}
              startIcon={<ICONS.Add className="size-4" />}
              className="!text-xs"
            >
              افزودن بک‌آپ
            </ButtonUI>
          </header>

          {backupRows.length === 0 ? (
            <p className="rounded-lg border border-dashed border-slate-200 bg-slate-50/40 py-3 text-center text-[11px] text-slate-400">
              گزارش بک‌آپی اضافه نشده است.
            </p>
          ) : (
            <div className="space-y-3">
              {backupRows.map((row, index) => (
                <div
                  key={row.key}
                  className="space-y-3 rounded-lg border border-slate-100 bg-slate-50/50 p-3"
                >
                  <div className="flex items-center justify-between">
                    <span className="text-[11px] font-medium text-slate-500">
                      بک‌آپ {toPersianDigits(index + 1)}
                    </span>
                    <ButtonUI
                      type="button"
                      disabled={isPending}
                      onClick={() => removeBackupRow(row.key)}
                      className="!min-w-fit !rounded-full !bg-transparent !p-1.5 !shadow-none hover:!bg-rose-50"
                    >
                      <ICONS.Remove className="size-4 text-rose-500" />
                    </ButtonUI>
                  </div>

                  <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
                    <div className="space-y-1 sm:col-span-3">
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
                            selectedProductsRef.current.set(row.key, option);
                          } else {
                            selectedProductsRef.current.delete(row.key);
                          }
                          updateBackupRow(row.key, { product: option });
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
                      label="نوع بک‌آپ"
                      options={catalog.backupTypes}
                      value={row.backupType}
                      error={errors[`${row.key}:backupType`]}
                      disabled={isPending}
                      onChange={(value) => {
                        updateBackupRow(row.key, { backupType: value });
                        clearError(`${row.key}:backupType`);
                      }}
                    />
                    <EnumField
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

                  <TextFieldUI
                    fullWidth
                    multiline
                    minRows={2}
                    disabled={isPending}
                    label="توضیحات (اختیاری)"
                    value={row.description}
                    onChange={(value) =>
                      updateBackupRow(row.key, { description: value })
                    }
                  />
                </div>
              ))}
            </div>
          )}
        </section>

        <section className="rounded-lg border border-slate-200 p-3">
          <header className="mb-3 flex items-center justify-between gap-2">
            <h3 className="text-sm font-bold text-slate-700">
              گزارش تسک‌ها
            </h3>
            <ButtonUI
              type="button"
              variant="outlined"
              size="small"
              disabled={isPending}
              onClick={addTaskRow}
              startIcon={<ICONS.Add className="size-4" />}
              className="!text-xs"
            >
              افزودن تسک
            </ButtonUI>
          </header>

          {taskRows.length === 0 ? (
            <p className="rounded-lg border border-dashed border-slate-200 bg-slate-50/40 py-3 text-center text-[11px] text-slate-400">
              گزارش تسکی اضافه نشده است.
            </p>
          ) : (
            <div className="space-y-3">
              {taskRows.map((row, index) => (
                <div
                  key={row.key}
                  className="space-y-3 rounded-lg border border-slate-100 bg-slate-50/50 p-3"
                >
                  <div className="flex items-center justify-between">
                    <span className="text-[11px] font-medium text-slate-500">
                      تسک {toPersianDigits(index + 1)}
                    </span>
                    <ButtonUI
                      type="button"
                      disabled={isPending}
                      onClick={() => removeTaskRow(row.key)}
                      className="!min-w-fit !rounded-full !bg-transparent !p-1.5 !shadow-none hover:!bg-rose-50"
                    >
                      <ICONS.Remove className="size-4 text-rose-500" />
                    </ButtonUI>
                  </div>

                  <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
                    <div className="space-y-1 sm:col-span-2">
                      <AutocompleteUI
                        fullWidth
                        required
                        disabled={isPending}
                        label="تسک"
                        selectOption={taskOptions}
                        value={row.taskSprint}
                        error={!!errors[`${row.key}:taskSprintId`]}
                        onLoadMore={loadTaskOptions}
                        onChange={(option) => {
                          if (option) {
                            selectedTasksRef.current.set(row.key, option);
                          } else {
                            selectedTasksRef.current.delete(row.key);
                          }
                          updateTaskRow(row.key, { taskSprint: option });
                          clearError(`${row.key}:taskSprintId`);
                        }}
                      />
                      {errors[`${row.key}:taskSprintId`] && (
                        <p className="text-[11px] text-rose-500">
                          {errors[`${row.key}:taskSprintId`]}
                        </p>
                      )}
                    </div>

                    <TextFieldUI
                      fullWidth
                      disabled={isPending}
                      label="زمان واقعی"
                      value={row.actualTime}
                      onChange={(value) =>
                        numberCheck(value, (validValue) => {
                          updateTaskRow(row.key, { actualTime: validValue });
                        })
                      }
                    />
                  </div>

                  <TextFieldUI
                    fullWidth
                    multiline
                    minRows={2}
                    disabled={isPending}
                    label="توضیحات (اختیاری)"
                    value={row.description}
                    onChange={(value) =>
                      updateTaskRow(row.key, { description: value })
                    }
                  />
                </div>
              ))}
            </div>
          )}
        </section>

        {formError && (
          <p className="rounded-lg border border-rose-200 bg-rose-50 px-3 py-2 text-[11px] text-rose-600">
            {formError}
          </p>
        )}

        <SubmitButtons
          loading={isPending}
          onCancel={onClose}
          submitLabel="ثبت گزارش"
        />
      </form>
    </DialogUI>
  );
};
