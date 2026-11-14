import { useEffect, useState } from "react";
import { z } from "zod";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";

import { useAbortableCall } from "@/shared/hooks/useAbortableCall";
import { editEmployee, getPremissions } from "../../services";
import { numberCheck } from "@/shared/lib/helper/numberCheck";

import toast from "@/shared/ui/toast";
import { DialogUI } from "@/shared/ui/dialogUI";
import { FormField } from "@/shared/ui/formField";
import { SubmitButtons } from "@/shared/ui/submitButtons";
import { TextFieldUI } from "@/shared/ui/textFieldUI";
import { AutocompleteMultipleUI } from "@/shared/ui/autocompleteMultipleUI";

import { useEmployeesCtx } from "../context/hooks";

import { EditEmployeeSchema } from "../../schemas";
import {
  JobPosition,
  JobPositionLabels,
} from "@/shared/constants/enums/jobPosition";

// --------------------------------------------------
// Types & Schema
// --------------------------------------------------

interface IPermission {
  code: string;
  title: string;
}

interface IPermissionCategory {
  categoryKey: string;
  categoryTitle: string;
  permissions: IPermission[];
}

const EmployeeFormSchema = EditEmployeeSchema.extend({
  permissions: z.array(z.string()).default([]),
});

type IForm = z.infer<typeof EmployeeFormSchema>;

// --------------------------------------------------
// Constants
// --------------------------------------------------

const positionOptions = Object.entries(JobPosition)
  .filter(([, v]) => typeof v === "number")
  .map(([, v]) => ({
    label: JobPositionLabels[v as JobPosition],
    value: v as JobPosition,
  }));

// --------------------------------------------------
// Component
// --------------------------------------------------

export const EditEmployee = ({ onClose }: { onClose: () => void }) => {
  const {
    states: { employee },
    handlers: { getEmployeesList },
  } = useEmployeesCtx();

  const [permissionCategories, setPermissionCategories] = useState<
    IPermissionCategory[]
  >([]);

  const [permissionLoading, setPermissionLoading] = useState(false);
  const [expandedCategories, setExpandedCategories] = useState<string[]>([]);

  const {
    control,
    formState: { errors },
    handleSubmit,
    reset,
  } = useForm<IForm>({
    defaultValues: {
      jobPosition:
        employee?.position?.map((p: any) => ({
          label: p.label,
          value: p.key,
        })) ?? [],
      email: employee?.email ?? "",
      phoneNumber: employee?.phoneNumber ?? "",
      name: employee?.employeeName ?? "",
      permissions: employee?.permissions ?? ([] as any),
    },
    resolver: zodResolver(EmployeeFormSchema) as any,
  });

  // --------------------------------------------------
  // Fetch Permissions
  // --------------------------------------------------

  useEffect(() => {
    let isMounted = true;

    const fetchPermissions = async () => {
      setPermissionLoading(true);

      try {
        const response = await getPremissions();

        if (!isMounted) return;

        const categories: IPermissionCategory[] = response?.data ?? [];

        setPermissionCategories(categories);

        setExpandedCategories(categories.map((item) => item.categoryKey));
      } catch (error) {
        console.error("ERROR_IN_FETCHING_PERMISSIONS", error);
      } finally {
        if (isMounted) {
          setPermissionLoading(false);
        }
      }
    };

    fetchPermissions();

    return () => {
      isMounted = false;
    };
  }, []);

  // --------------------------------------------------
  // Permission Handlers
  // --------------------------------------------------

  const toggleCategory = (
    category: IPermissionCategory,
    selectedPermissions: string[],
    onChange: (value: string[]) => void,
  ) => {
    const categoryCodes = category.permissions.map(
      (permission) => permission.code,
    );

    const isAllSelected = categoryCodes.every((code) =>
      selectedPermissions.includes(code),
    );

    const updatedPermissions = isAllSelected
      ? selectedPermissions.filter((code) => !categoryCodes.includes(code))
      : [...new Set([...selectedPermissions, ...categoryCodes])];

    onChange(updatedPermissions);
  };

  const togglePermission = (
    code: string,
    selectedPermissions: string[],
    onChange: (value: string[]) => void,
  ) => {
    const exists = selectedPermissions.includes(code);

    onChange(
      exists
        ? selectedPermissions.filter((item) => item !== code)
        : [...selectedPermissions, code],
    );
  };

  const toggleExpandCategory = (categoryKey: string) => {
    setExpandedCategories((prev) =>
      prev.includes(categoryKey)
        ? prev.filter((key) => key !== categoryKey)
        : [...prev, categoryKey],
    );
  };

  const handleClose = () => {
    reset();
    onClose();
  };

  // --------------------------------------------------
  // Submit
  // --------------------------------------------------

  const { isPending, onSubmit } = useAbortableCall(
    async (values: IForm, { signal }) => {
      if (!employee) return null;

      const { message } = await editEmployee(
        {
          id: employee.employeeId,
          position: values.jobPosition.map((o) => o.value),
          userId: employee.userId,
          email: values.email,
          phoneNumber: values.phoneNumber,
          name: values.name,
          permissions: values.permissions as any,
        },
        {
          signal,
        },
      );

      return message;
    },
    (message) => {
      if (message) toast.success(message);

      getEmployeesList({});
      handleClose();
    },
    (error) => console.error("ERROR_IN_EDITING_EMPLOYEE", error),
  );

  // --------------------------------------------------
  // UI
  // --------------------------------------------------

  return (
    <DialogUI
      open
      title={`ویرایش کارمند ${employee?.employeeName}`}
      onClose={handleClose}
      contentClassName="!pb-16 !pt-4"
      maxWidth="md"
    >
      <form
        onSubmit={handleSubmit(onSubmit)}
        className="grid grid-cols-1 sm:grid-cols-2 gap-3"
      >
        {/* Name */}

        <div className="!space-y-1">
          <FormField
            control={control}
            name="name"
            errors={errors}
            renderField={(field) => (
              <TextFieldUI
                {...field}
                disabled={isPending}
                type="text"
                placeholder=""
                label="نام"
              />
            )}
          />
        </div>

        {/* Job Position */}

        <div className="!space-y-1">
          <FormField
            control={control}
            name="jobPosition"
            errors={errors}
            renderField={(field) => (
              <AutocompleteMultipleUI
                {...field}
                disabled={isPending}
                selectOption={positionOptions}
                label="نقش"
                limitTags={1}
                required
              />
            )}
          />
        </div>

        {/* Email */}

        <div className="!space-y-1">
          <FormField
            control={control}
            name="email"
            errors={errors}
            renderField={(field) => (
              <TextFieldUI
                {...field}
                disabled={isPending}
                type="email"
                placeholder="example@gmail.com"
                label="ایمیل"
              />
            )}
          />
        </div>

        {/* Phone Number */}

        <div className="!space-y-1">
          <FormField
            control={control}
            name="phoneNumber"
            errors={errors}
            renderField={(field) => (
              <TextFieldUI
                {...field}
                disabled={isPending}
                placeholder="...09"
                label="شماره همراه"
                onChange={(v) => numberCheck(v, field.onChange)}
                slotProps={{
                  htmlInput: {
                    maxLength: 11,
                  },
                }}
              />
            )}
          />
        </div>

        {/* Permissions */}

        <div className="col-span-2 space-y-3">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="text-sm font-semibold">دسترسی‌ها و مجوزها</h3>
            </div>
          </div>

          <FormField
            control={control}
            name="permissions"
            errors={errors}
            renderField={(field) => {
              const selectedPermissions: string[] = field.value ?? [];

              return (
                <div className="space-y-3">
                  {/* Loading */}

                  {permissionLoading && (
                    <div className="py-8 text-center text-sm text-gray-500">
                      در حال دریافت مجوزها...
                    </div>
                  )}

                  {/* Categories */}

                  {!permissionLoading && (
                    <div className="space-y-2">
                      {permissionCategories.map((category) => {
                        const categoryCodes = category.permissions.map(
                          (permission) => permission.code,
                        );

                        const categorySelectedCount = categoryCodes.filter(
                          (code) => selectedPermissions.includes(code),
                        ).length;

                        const isExpanded = expandedCategories.includes(
                          category.categoryKey,
                        );

                        const isAllSelected =
                          categoryCodes.length > 0 &&
                          categorySelectedCount === categoryCodes.length;

                        return (
                          <div
                            key={category.categoryKey}
                            className="rounded-lg border border-gray-200 overflow-hidden"
                          >
                            {/* Category Header */}

                            <div className="flex items-center justify-between gap-2 px-3 py-3 bg-gray-50">
                              <button
                                type="button"
                                onClick={() =>
                                  toggleExpandCategory(category.categoryKey)
                                }
                                className="flex items-center gap-2 text-sm font-medium"
                              >
                                <span
                                  className={`transition-transform ${
                                    isExpanded ? "rotate-180" : ""
                                  }`}
                                >
                                  ▼
                                </span>

                                {category.categoryTitle}

                                <span className="text-xs text-gray-500">
                                  ({categorySelectedCount}/
                                  {category.permissions.length})
                                </span>
                              </button>

                              <button
                                type="button"
                                disabled={isPending}
                                onClick={() =>
                                  toggleCategory(
                                    category,
                                    selectedPermissions,
                                    field.onChange,
                                  )
                                }
                                className="text-xs text-primary hover:underline"
                              >
                                {isAllSelected ? "لغو انتخاب" : "انتخاب همه"}
                              </button>
                            </div>

                            {/* Category Permissions */}

                            {isExpanded && (
                              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 p-3">
                                {category.permissions.map((permission) => (
                                  <label
                                    key={permission.code}
                                    className="flex items-center gap-2 cursor-pointer text-sm"
                                  >
                                    <input
                                      type="checkbox"
                                      checked={selectedPermissions.includes(
                                        permission.code,
                                      )}
                                      disabled={isPending}
                                      onChange={() =>
                                        togglePermission(
                                          permission.code,
                                          selectedPermissions,
                                          field.onChange,
                                        )
                                      }
                                      className="size-4 accent-primary cursor-pointer"
                                    />

                                    <span>{permission.title}</span>
                                  </label>
                                ))}
                              </div>
                            )}
                          </div>
                        );
                      })}
                    </div>
                  )}
                </div>
              );
            }}
          />
        </div>

        {/* Submit Buttons */}

        <div className="absolute right-1/2 translate-x-1/2 bottom-0 flex items-center justify-center gap-2 sm:col-span-2">
          <SubmitButtons
            loading={isPending}
            disabled={isPending || permissionLoading}
            cancelLabel="لغو"
            onCancel={handleClose}
          />
        </div>
      </form>
    </DialogUI>
  );
};
