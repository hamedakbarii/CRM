import { useCallback, useEffect, useRef, useState } from "react";

import { MenuItem } from "@mui/material";

import type { IResBase } from "@/app/config/intereptor/base";
import { useAbortableCall } from "@/shared/hooks/useAbortableCall";
import { numberCheck } from "@/shared/lib/helper/numberCheck";
import {
  getEmployeeSelectList,
  getProductsSelectList,
} from "@/shared/services";
import type { ILoadMoreParams } from "@/shared/constants/types";
import { AutocompleteUI } from "@/shared/ui/autoCompleteUI";
import type { IAutoCompleteUIOptions } from "@/shared/ui/autoCompleteUI";
import { DialogUI } from "@/shared/ui/dialogUI";
import { SelectFieldUI } from "@/shared/ui/selectFieldUI";
import { SubmitButtons } from "@/shared/ui/submitButtons";
import { TextAreaUI } from "@/shared/ui/textAreaUI";
import { TextFieldUI } from "@/shared/ui/textFieldUI";
import toast from "@/shared/ui/toast";

import {
  createBackupReport,
  getBackupLocationTypeOptions,
  getBackupStatusTypeOptions,
  getBackupTypeOptions,
} from "../../services";
import type {
  IBackupTypeOption,
  ICreateBackupReportBody,
} from "../../services";
import type {
  IEnumOption,
  IReportEnumCatalog,
  ReportEnumValue,
} from "../utils/reportUtils";

interface AddBackupReportModalProps {
  catalog: IReportEnumCatalog;
  onClose: () => void;
  onAdded: () => void;
}

type AutocompleteOption = IAutoCompleteUIOptions<string, number>;

type AddFormErrorKey =
  | "employeeId"
  | "productId"
  | "backupType"
  | "backupLocationType"
  | "backupStatusType"
  | "description";

type AddFormErrors = Partial<Record<AddFormErrorKey, string>>;

interface EnumFieldProps {
  label: string;
  options: IEnumOption[];
  value: ReportEnumValue | "";
  error?: string;
  disabled?: boolean;
  forceSelect?: boolean;
  onChange: (value: ReportEnumValue | "") => void;
}

const EnumField = ({
  label,
  options,
  value,
  error,
  disabled,
  forceSelect,
  onChange,
}: EnumFieldProps) => {
  if (options.length > 0 || forceSelect) {
    return (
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
  }

  const textValue = typeof value === "string" ? value : String(value);

  return (
    <div className="space-y-1">
      <TextFieldUI
        label={`${label} (کد عددی)`}
        required
        value={textValue}
        error={!!error}
        disabled={disabled}
        helperText={
          error || "گزینه‌ای از گزارش‌های موجود یافت نشد؛ کد عددی را وارد کنید."
        }
        onChange={(nextValue) =>
          numberCheck(nextValue, (validValue) => onChange(validValue))
        }
      />
    </div>
  );
};

const normalizeEnumInput = (
  value: ReportEnumValue | "",
): ReportEnumValue | null => {
  if (value === "" || value === null || value === undefined) return null;
  if (typeof value === "number") return Number.isFinite(value) ? value : null;

  const trimmed = value.trim();
  if (!trimmed) return null;
  if (/^-?\d+$/.test(trimmed)) return Number(trimmed);
  return trimmed;
};

export const AddBackupReportModal = ({
  catalog,
  onClose,
  onAdded,
}: AddBackupReportModalProps) => {
  const [employeeOptions, setEmployeeOptions] = useState<
    AutocompleteOption[]
  >([]);
  const [productOptions, setProductOptions] = useState<AutocompleteOption[]>(
    [],
  );
  const [employee, setEmployee] = useState<AutocompleteOption | null>(null);
  const [product, setProduct] = useState<AutocompleteOption | null>(null);
  const selectedEmployeeRef = useRef<AutocompleteOption | null>(null);
  const selectedProductRef = useRef<AutocompleteOption | null>(null);

  const [enumValues, setEnumValues] = useState<{
    backupType: ReportEnumValue | "";
    backupLocationType: ReportEnumValue | "";
    backupStatusType: ReportEnumValue | "";
  }>({
    backupType: "",
    backupLocationType: "",
    backupStatusType: "",
  });
  const [description, setDescription] = useState("");
  const [errors, setErrors] = useState<AddFormErrors>({});
  const [backupTypeOptions, setBackupTypeOptions] = useState<IEnumOption[]>(
    catalog.backupTypes,
  );
  const [backupLocationOptions, setBackupLocationOptions] = useState<
    IEnumOption[]
  >(catalog.backupLocations);
  const [backupStatusOptions, setBackupStatusOptions] = useState<IEnumOption[]>(
    catalog.backupStatuses,
  );

  useEffect(() => {
    let isActive = true;

    const loadOptions = (
      request: Promise<IResBase<IBackupTypeOption[]>>,
      setter: (options: IEnumOption[]) => void,
      errorLabel: string,
    ) => {
      request
        .then((res) => {
          if (!isActive) return;

          const list = Array.isArray(res.data) ? res.data : [];
          if (list.length === 0) return;

          setter(
            list.map((item) => ({ value: item.key, label: item.label })),
          );
        })
        .catch((error) => {
          console.error(`ERROR_IN_GET_${errorLabel}`, error);
        });
    };

    loadOptions(
      getBackupTypeOptions(),
      (options) => setBackupTypeOptions(options),
      "BACKUP_TYPES",
    );
    loadOptions(
      getBackupLocationTypeOptions(),
      (options) => setBackupLocationOptions(options),
      "BACKUP_LOCATION_TYPES",
    );
    loadOptions(
      getBackupStatusTypeOptions(),
      (options) => setBackupStatusOptions(options),
      "BACKUP_STATUS_TYPES",
    );

    return () => {
      isActive = false;
    };
  }, []);

  const clearError = (key: AddFormErrorKey) => {
    setErrors((prev) => {
      if (!prev[key]) return prev;
      const next = { ...prev };
      delete next[key];
      return next;
    });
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
      params.PageNumber === 1 ? firstPageOptions : [...prev, ...newOptions],
    );

    return data;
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
    const selected = selectedProductRef.current;
    const firstPageOptions =
      params.PageNumber === 1 && selected
        ? [
            selected,
            ...newOptions.filter((option) => option.value !== selected.value),
          ]
        : newOptions;

    setProductOptions((prev) =>
      params.PageNumber === 1 ? firstPageOptions : [...prev, ...newOptions],
    );

    return data;
  };

  const submitCreate = useCallback(
    async (
      values: ICreateBackupReportBody,
      { signal }: { signal: AbortSignal },
    ) => createBackupReport(values, { signal }),
    [],
  );

  const onCreateSuccess = useCallback(
    (res: IResBase<any>) => {
      const message =
        res?.message || (typeof res?.data === "string" ? res.data : null);
      toast.success(message || "گزارش بک‌آپ با موفقیت ثبت شد");
      onAdded();
      onClose();
    },
    [onAdded, onClose],
  );

  const onCreateError = useCallback((error: unknown) => {
    console.error("ERROR_IN_CREATE_BACKUP_REPORT", error);
  }, []);

  const { isPending, onSubmit: submit } = useAbortableCall(
    submitCreate,
    onCreateSuccess,
    onCreateError,
  );

  const handleSubmit = (event: React.FormEvent) => {
    event.preventDefault();
    if (isPending) return;

    const backupType = normalizeEnumInput(enumValues.backupType);
    const backupLocationType = normalizeEnumInput(
      enumValues.backupLocationType,
    );
    const backupStatusType = normalizeEnumInput(enumValues.backupStatusType);
    const trimmedDescription = description.trim();

    const nextErrors: AddFormErrors = {};
    if (!employee) nextErrors.employeeId = "انتخاب کارمند الزامی است";
    if (!product) nextErrors.productId = "انتخاب محصول الزامی است";
    if (backupType === null)
      nextErrors.backupType = "نوع بک‌آپ را مشخص کنید";
    if (backupLocationType === null)
      nextErrors.backupLocationType = "محل ذخیره‌سازی را مشخص کنید";
    if (backupStatusType === null)
      nextErrors.backupStatusType = "وضعیت بک‌آپ را مشخص کنید";
    if (!trimmedDescription)
      nextErrors.description = "توضیحات را وارد کنید";

    setErrors(nextErrors);

    if (
      Object.keys(nextErrors).length > 0 ||
      !employee ||
      !product ||
      backupType === null ||
      backupLocationType === null ||
      backupStatusType === null
    ) {
      return;
    }

    submit({
      employeeId: employee.value,
      productId: product.value,
      backupType,
      backupLocationType,
      backupStatusType,
      description: trimmedDescription,
    });
  };

  return (
    <DialogUI open title="ثبت گزارش بک‌آپ" onClose={onClose} maxWidth="sm">
      <form
        noValidate
        onSubmit={handleSubmit}
        className="flex flex-col gap-3 pb-1"
      >
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          <div className="space-y-1">
            <AutocompleteUI
              fullWidth
              required
              disabled={isPending}
              label="کارمند"
              selectOption={employeeOptions}
              value={employee}
              error={!!errors.employeeId}
              onLoadMore={loadEmployeeOptions}
              onChange={(option) => {
                selectedEmployeeRef.current = option;
                setEmployee(option);
                clearError("employeeId");
              }}
            />
            {errors.employeeId && (
              <p className="text-[11px] text-rose-500">{errors.employeeId}</p>
            )}
          </div>

          <div className="space-y-1">
            <AutocompleteUI
              fullWidth
              required
              disabled={isPending}
              label="محصول"
              selectOption={productOptions}
              value={product}
              error={!!errors.productId}
              onLoadMore={loadProductOptions}
              onChange={(option) => {
                selectedProductRef.current = option;
                setProduct(option);
                clearError("productId");
              }}
            />
            {errors.productId && (
              <p className="text-[11px] text-rose-500">{errors.productId}</p>
            )}
          </div>
        </div>

        <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
          <EnumField
            label="نوع بک‌آپ"
            options={backupTypeOptions}
            forceSelect
            value={enumValues.backupType}
            error={errors.backupType}
            disabled={isPending}
            onChange={(value) => {
              setEnumValues((prev) => ({ ...prev, backupType: value }));
              clearError("backupType");
            }}
          />
          <EnumField
            label="محل ذخیره‌سازی"
            options={backupLocationOptions}
            forceSelect
            value={enumValues.backupLocationType}
            error={errors.backupLocationType}
            disabled={isPending}
            onChange={(value) => {
              setEnumValues((prev) => ({
                ...prev,
                backupLocationType: value,
              }));
              clearError("backupLocationType");
            }}
          />
          <EnumField
            label="وضعیت بک‌آپ"
            options={backupStatusOptions}
            forceSelect
            value={enumValues.backupStatusType}
            error={errors.backupStatusType}
            disabled={isPending}
            onChange={(value) => {
              setEnumValues((prev) => ({ ...prev, backupStatusType: value }));
              clearError("backupStatusType");
            }}
          />
        </div>

        <div className="space-y-1">
          <TextAreaUI
            label="توضیحات"
            required
            multiline
            minRows={3}
            disabled={isPending}
            value={description}
            error={!!errors.description}
            onChange={(value) => {
              setDescription(value);
              clearError("description");
            }}
          />
          {errors.description && (
            <p className="text-[11px] text-rose-500">{errors.description}</p>
          )}
        </div>

        <SubmitButtons
          loading={isPending}
          onCancel={onClose}
          submitLabel="ثبت گزارش"
        />
      </form>
    </DialogUI>
  );
};
