// editProductModal.tsx
import { useEffect } from "react";
import { useForm, FormProvider } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { AutocompleteMultipleUI } from "@/shared/ui/autocompleteMultipleUI";
import { AutocompleteUI } from "@/shared/ui/autoCompleteUI";
import { DialogUI } from "@/shared/ui/dialogUI";
import { FormField } from "@/shared/ui/formField";
import { SubmitButtons } from "@/shared/ui/submitButtons";
import {
  CenterTypes,
  CenterTypesLabel,
} from "@/shared/constants/enums/centerTypes";
import {
  CenterDetailsTypes,
  CenterDetailsTypesLabel,
} from "@/shared/constants/enums/centerDetailsTypes";
import { z } from "zod";
import {
  DepartmentTypes,
  DepartmentTypesLabel,
} from "@/shared/constants/enums/departmentTypes";
import {
  SoftwareStatus,
  SoftwareStatusLabel,
} from "@/shared/constants/enums/softwareStatus";
import { Checkbox, FormControlLabel } from "@mui/material";
import { useAbortableCall } from "@/shared/hooks/useAbortableCall";
import { editProduct } from "../../../../services";
import toast from "@/shared/ui/toast";
import { EditProductSchema } from "./schema";

type IForm = z.infer<typeof EditProductSchema>;

interface EditProductModalProps {
  onClose: () => void;
  open: boolean;
  initialData?: any;
  customerId?: number;
  productId?: number;
}

const normalizeOptions = <T extends number>(
  items: unknown,
  labelMap: Record<T, string>,
  nestedKey?: string,
): any[] => {
  if (!Array.isArray(items)) return [];

  return items.map((item) => {
    if (
      item &&
      typeof item === "object" &&
      "label" in item &&
      "value" in item
    ) {
      return item as { label: string; value: T };
    }

    const value =
      nestedKey && item && typeof item === "object" && nestedKey in item
        ? (item as Record<string, unknown>)[nestedKey]
        : item;

    return {
      label: (labelMap[value as T] ?? String(value ?? "")) as any,
      value: value as T,
    };
  });
};

export default function EditProductModal({
  onClose,
  open,
  initialData,
  customerId,
  productId,
}: EditProductModalProps) {
  const centerTypesOptions = Object.entries(CenterTypes)
    .filter(([, v]) => typeof v === "number")
    .map(([, v]) => ({
      label: CenterTypesLabel[v as CenterTypes],
      value: v as CenterTypes,
    }));

  const centerDetailsTypesOptions = Object.entries(CenterDetailsTypes)
    .filter(([, v]) => typeof v === "number")
    .map(([, v]) => ({
      label: CenterDetailsTypesLabel[v as CenterDetailsTypes],
      value: v as CenterDetailsTypes,
    }));

  const departmentTypesOptions = Object.entries(DepartmentTypes)
    .filter(([, v]) => typeof v === "number")
    .map(([, v]) => ({
      label: DepartmentTypesLabel[v as DepartmentTypes],
      value: v as DepartmentTypes,
    }));

  const softwareStatusOptions = Object.entries(SoftwareStatus)
    .filter(([, v]) => typeof v === "number")
    .map(([, v]) => ({
      label: SoftwareStatusLabel[v as SoftwareStatus],
      value: v as SoftwareStatus,
    }));

  const form = useForm<IForm>({
    resolver: zodResolver(EditProductSchema),
    defaultValues: {
      centerType: initialData?.centerType ?? null,
      centerDetailsType: normalizeOptions(
        initialData?.centerDetailsType,
        CenterDetailsTypesLabel as Record<number, string>,
      ),
      departmentType: normalizeOptions(
        initialData?.departmentType,
        DepartmentTypesLabel as Record<number, string>,
      ),
      softwareStatus: normalizeOptions(
        initialData?.softwareStatus,
        SoftwareStatusLabel as Record<number, string>,
        "softwareStatus",
      ),
      managementFollowUp: initialData?.managementFollowUp ?? false,
    },
  });

  const {
    handleSubmit,
    reset,
    control,
    formState: { errors },
  } = form;

  const { isPending, onSubmit } = useAbortableCall(
    async (values: IForm, { signal }) => {
      if (!productId) return;

      const productData = {
        centerType: values.centerType,
        centerDetailsType: values.centerDetailsType,
        departmentType: values.departmentType,
        softwareStatus: values.softwareStatus,
        managementFollowUp: values.managementFollowUp,
      };

      const { message } = await editProduct(
        {
          id: productId,
          customerId: customerId,
          ...productData,
        },
        { signal },
      );

      return message;
    },
    (message) => {
      if (message) toast.success(message);
      onClose();
    },
    (error) => {
      console.error("ERROR_EDIT_PRODUCT", error);
      toast.error("خطا در ویرایش محصول");
    },
  );

  useEffect(() => {
    if (initialData && open) {
      reset({
        centerType: initialData.centerType ?? null,
        centerDetailsType: normalizeOptions(
          initialData.centerDetailsType,
          CenterDetailsTypesLabel as Record<number, string>,
        ),
        departmentType: normalizeOptions(
          initialData.departmentType,
          DepartmentTypesLabel as Record<number, string>,
        ),
        softwareStatus: normalizeOptions(
          initialData.softwareStatus,
          SoftwareStatusLabel as Record<number, string>,
          "softwareStatus",
        ),
        managementFollowUp: initialData.managementFollowUp ?? false,
      });
    }
  }, [initialData, open, reset]);

  const onerror = (err: any) => {
    console.log(err);
  };

  return (
    <DialogUI onClose={onClose} maxWidth="md" open={open}>
      <FormProvider {...form}>
        <form
          onSubmit={handleSubmit(onSubmit, onerror)}
          className="grid grid-cols-2 sm:grid-cols-2 gap-3 p-4 relative"
        >
          <div className="col-span-2 sm:col-span-1">
            <FormField
              control={control}
              name="centerType"
              errors={errors}
              renderField={(field) => (
                <AutocompleteUI
                  {...field}
                  label="نوع مرکز"
                  selectOption={centerTypesOptions}
                  value={
                    centerTypesOptions.find((o) => o.value === field.value) ||
                    null
                  }
                  onChange={(o) => field.onChange(o ? o.value : null)}
                />
              )}
            />
          </div>

          <div className="col-span-2 sm:col-span-1">
            <FormField
              control={control}
              name="centerDetailsType"
              errors={errors}
              renderField={(field) => (
                <AutocompleteMultipleUI
                  {...field}
                  label="جزئیات مرکز"
                  value={field.value ?? []}
                  selectOption={centerDetailsTypesOptions}
                  limitTags={6}
                />
              )}
            />
          </div>

          <div className="col-span-2 sm:col-span-2">
            <FormField
              control={control}
              name="departmentType"
              errors={errors}
              renderField={(field) => (
                <AutocompleteMultipleUI
                  {...field}
                  label="جزئیات بخش های مرکز"
                  selectOption={departmentTypesOptions}
                  value={field.value ?? []}
                />
              )}
            />
          </div>

          <div className="col-span-2 sm:col-span-2">
            <FormField
              control={control}
              name="softwareStatus"
              errors={errors}
              renderField={(field) => (
                <AutocompleteMultipleUI
                  {...field}
                  label="وضعیت نرم افزار"
                  selectOption={softwareStatusOptions}
                  value={field.value ?? []}
                  limitTags={3}
                  required
                />
              )}
            />
          </div>

          {/* <div className="col-span-2 sm:col-span-1">
            <FormField
              control={control}
              name="softwareStatus"
              errors={errors}
              renderField={(field) => (
                <AutocompleteMultipleUI
                  {...field}
                  label="وضعیت نرم افزار"
                  selectOption={softwareStatusOptions}
                  value={
                    softwareStatusOptions.filter((opt) =>
                      field.value?.includes(opt.value),
                    ) || []
                  }
                  limitTags={3}
                  required
                />
              )}
            />
          </div> */}

          <div className="col-span-2 sm:col-span-1">
            <FormField
              control={control}
              name="managementFollowUp"
              errors={errors}
              renderField={(field) => (
                <FormControlLabel
                  label="نیاز به پیگیری مدیریت"
                  control={
                    <Checkbox
                      {...field}
                      size="small"
                      checked={field.value}
                      onChange={(_, c) => field.onChange(c)}
                    />
                  }
                />
              )}
            />
          </div>

          <div className="absolute bottom-4 right-1/2 translate-x-1/2">
            <SubmitButtons
              loading={isPending}
              disabled={isPending}
              cancelLabel="لغو"
              onSubmit={() => {
                const values = form.getValues();
                onSubmit(values);
              }}
              onCancel={onClose}
            />
          </div>
        </form>
      </FormProvider>
    </DialogUI>
  );
}
