import { useMemo, useState } from "react";
import {
  Accordion,
  AccordionDetails,
  AccordionSummary,
  Checkbox,
  FormControlLabel,
  Typography,
} from "@mui/material";

import { cn } from "@/shared/lib";
import { toPersianDigits } from "@/shared/lib/helper/dateTimeHelper";
import { ICONS } from "@/shared/constants/icons";
import { ButtonUI } from "@/shared/ui/buttonUI";

import {
  IGetEmployeeResponse,
  IPermissions,
} from "@/features/admin/pages/employees/services/models/employee";

interface PermissionsPanelProps {
  employee: IGetEmployeeResponse | null;
  permissions: IPermissions[];
  selectedCodes: string[];
  isDirty: boolean;
  isLoadingEmployee: boolean;
  isLoadingPermissions: boolean;
  isSaving: boolean;
  onChange: (codes: string[]) => void;
  onReset: () => void;
  onSave: () => void;
}

export const PermissionsPanel = ({
  employee,
  permissions,
  selectedCodes,
  isDirty,
  isLoadingEmployee,
  isLoadingPermissions,
  isSaving,
  onChange,
  onReset,
  onSave,
}: PermissionsPanelProps) => {
  const [expandedCategories, setExpandedCategories] = useState<string[]>([]);

  const categories = useMemo(
    () =>
      permissions.filter((category) => (category.permissions?.length ?? 0) > 0),
    [permissions],
  );

  const selectedSet = useMemo(() => new Set(selectedCodes), [selectedCodes]);

  const totalPermissions = useMemo(
    () =>
      categories.reduce(
        (total, category) => total + category.permissions.length,
        0,
      ),
    [categories],
  );

  const toggleExpanded = (categoryKey: string) => {
    setExpandedCategories((prev) =>
      prev.includes(categoryKey)
        ? prev.filter((key) => key !== categoryKey)
        : [...prev, categoryKey],
    );
  };

  const togglePermission = (code: string) => {
    onChange(
      selectedSet.has(code)
        ? selectedCodes.filter((item) => item !== code)
        : [...selectedCodes, code],
    );
  };

  const toggleCategory = (category: IPermissions) => {
    const categoryCodes = category.permissions.map(
      (permission) => permission.code,
    );

    const isAllSelected = categoryCodes.every((code) => selectedSet.has(code));

    onChange(
      isAllSelected
        ? selectedCodes.filter((code) => !categoryCodes.includes(code))
        : Array.from(new Set([...selectedCodes, ...categoryCodes])),
    );
  };

  // ─── Empty / Loading ─────────────────────────────────────────

  if (!employee && !isLoadingEmployee) {
    return (
      <div className="flex flex-col items-center justify-center gap-2 h-[calc(100vh-260px)] min-h-[420px] rounded-xl border border-dashed border-gray-300 bg-white p-6 text-center">
        <ICONS.Key className="size-10 text-gray-300" />
        <Typography className="!mt-1 !text-sm !font-medium !text-gray-600">
          برای مدیریت دسترسی‌ها یک کارمند را انتخاب کنید.
        </Typography>
        <Typography className="!text-xs !text-gray-400">
          با انتخاب هر کارمند از لیست، دسترسی‌های او نمایش داده می‌شود.
        </Typography>
      </div>
    );
  }

  if (isLoadingEmployee || !employee) {
    return (
      <div className="flex items-center justify-center h-[calc(100vh-260px)] min-h-[420px] rounded-xl border border-gray-200 bg-white p-6 text-center text-sm text-gray-500">
        در حال دریافت اطلاعات کارمند...
      </div>
    );
  }

  const positionsLabel =
    employee.position
      ?.map((position) => position.label)
      .filter(Boolean)
      .join("، ") || "-";

  return (
    <div className="flex flex-col h-[calc(100vh-260px)] min-h-[420px] rounded-xl border border-gray-200 bg-white overflow-hidden">
      {/* Header */}

      <div className="flex flex-wrap items-start justify-between gap-3 border-b border-gray-100 p-4">
        <div className="min-w-0">
          <Typography className="!text-base !font-semibold !text-gray-800">
            {employee.employeeName}
          </Typography>
          <Typography className="!mt-1 !text-xs !text-gray-500">
            {positionsLabel}
          </Typography>
        </div>

        <div className="flex items-center gap-2">
          <span className="rounded-full bg-gray-100 px-2.5 py-1 text-xs text-gray-600">
            {toPersianDigits(selectedCodes.length)} از{" "}
            {toPersianDigits(totalPermissions)} دسترسی
          </span>

          {isDirty && (
            <span className="rounded-full bg-amber-100 px-2.5 py-1 text-xs text-amber-700">
              تغییرات ذخیره نشده
            </span>
          )}
        </div>
      </div>

      {/* Categories */}

      <div className="flex-1 overflow-y-auto p-4">
        {isLoadingPermissions && (
          <div className="py-8 text-center text-sm text-gray-500">
            در حال دریافت دسترسی‌ها...
          </div>
        )}

        {!isLoadingPermissions && categories.length === 0 && (
          <div className="py-8 text-center text-sm text-gray-500">
            دسترسی‌ای یافت نشد.
          </div>
        )}

        {!isLoadingPermissions &&
          categories.map((category) => {
            const isExpanded = expandedCategories.includes(
              category.categoryKey,
            );

            const categoryCodes = category.permissions.map(
              (permission) => permission.code,
            );

            const selectedCount = categoryCodes.filter((code) =>
              selectedSet.has(code),
            ).length;

            const isAllSelected =
              categoryCodes.length > 0 &&
              selectedCount === categoryCodes.length;

            return (
              <Accordion
                key={category.categoryKey}
                expanded={isExpanded}
                onChange={() => toggleExpanded(category.categoryKey)}
                disableGutters
                className="!mb-2 !rounded-lg !border !border-gray-200 !shadow-none before:!hidden"
              >
                <AccordionSummary
                  expandIcon={<ICONS.ChevronDown className="size-4" />}
                  className="!min-h-0 !px-3 !py-1"
                >
                  <div className="flex w-full items-center justify-between gap-2 pl-2">
                    <div className="flex min-w-0 items-center gap-2">
                      <span className="text-sm font-medium text-gray-800">
                        {category.categoryTitle}
                      </span>
                      <span className="text-xs text-gray-500">
                        ({toPersianDigits(selectedCount)}/
                        {toPersianDigits(category.permissions.length)})
                      </span>
                    </div>

                    <button
                      type="button"
                      disabled={isSaving}
                      onClick={(event) => {
                        event.stopPropagation();
                        toggleCategory(category);
                      }}
                      className={cn(
                        "whitespace-nowrap text-xs text-primary hover:underline",
                        isSaving && "cursor-not-allowed opacity-50",
                      )}
                    >
                      {isAllSelected ? "لغو انتخاب همه" : "انتخاب همه"}
                    </button>
                  </div>
                </AccordionSummary>

                <AccordionDetails className="!px-3 !pb-3 !pt-0">
                  <div className="grid grid-cols-1 gap-1.5 sm:grid-cols-2">
                    {category.permissions.map((permission) => (
                      <FormControlLabel
                        key={permission.code}
                        className="!m-0 rounded-lg border border-gray-100 px-2 py-1 hover:bg-gray-50"
                        control={
                          <Checkbox
                            size="small"
                            checked={selectedSet.has(permission.code)}
                            disabled={isSaving}
                            onChange={() => togglePermission(permission.code)}
                          />
                        }
                        label={
                          <span className="text-sm text-gray-700">
                            {permission.title}
                          </span>
                        }
                      />
                    ))}
                  </div>
                </AccordionDetails>
              </Accordion>
            );
          })}
      </div>

      {/* Footer */}

      <div className="flex items-center justify-end gap-2 border-t border-gray-100 p-3">
        <ButtonUI
          variant="outlined"
          color="inherit"
          disabled={!isDirty || isSaving}
          onClick={onReset}
        >
          بازنشانی
        </ButtonUI>

        <ButtonUI
          loading={isSaving}
          disabled={!isDirty || isSaving}
          onClick={onSave}
          className="!min-w-28 !bg-gray-700"
        >
          ذخیره دسترسی‌ها
        </ButtonUI>
      </div>
    </div>
  );
};
