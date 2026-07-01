// editProductModal.tsx
import { useEffect, useMemo } from "react";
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
): { label: string; value: T }[] => {
  if (!items) return [];
  if (!Array.isArray(items)) return [];

  return items
    .map((item) => {
      if (item && typeof item === "object" && nestedKey && nestedKey in item) {
        const value = (item as Record<string, unknown>)[nestedKey];
        if (value === undefined || value === null) return null;
        return {
          label: labelMap[value as T] ?? String(value),
          value: value as T,
        };
      }

      if (
        item &&
        typeof item === "object" &&
        "label" in item &&
        "value" in item
      ) {
        return item as { label: string; value: T };
      }

      if (typeof item === "number" || typeof item === "string") {
        const numValue = Number(item);
        if (isNaN(numValue)) return null;
        return {
          label: labelMap[numValue as T] ?? String(item),
          value: numValue as T,
        };
      }

      return null;
    })
    .filter((item): item is { label: string; value: T } => item !== null);
};

export default function EditProductModal({
  onClose,
  open,
  initialData,
  customerId,
  productId,
}: EditProductModalProps) {
  const data = useMemo(() => {
    if (!initialData) return null;
    return Array.isArray(initialData) ? initialData[0] : initialData;
  }, [initialData]);

  // لاگ برای دیباگ
  useEffect(() => {
    console.log("🔍 EditProductModal props:", {
      customerId,
      productId,
      open,
      hasInitialData: !!initialData,
    });
  }, [customerId, productId, open, initialData]);

  const centerTypesOptions = useMemo(
    () =>
      Object.entries(CenterTypes)
        .filter(([, v]) => typeof v === "number")
        .map(([, v]) => ({
          label: CenterTypesLabel[v as CenterTypes],
          value: v as CenterTypes,
        })),
    [],
  );

  const centerDetailsTypesOptions = useMemo(
    () =>
      Object.entries(CenterDetailsTypes)
        .filter(([, v]) => typeof v === "number")
        .map(([, v]) => ({
          label: CenterDetailsTypesLabel[v as CenterDetailsTypes],
          value: v as CenterDetailsTypes,
        })),
    [],
  );

  const departmentTypesOptions = useMemo(
    () =>
      Object.entries(DepartmentTypes)
        .filter(([, v]) => typeof v === "number")
        .map(([, v]) => ({
          label: DepartmentTypesLabel[v as DepartmentTypes],
          value: v as DepartmentTypes,
        })),
    [],
  );

  const softwareStatusOptions = useMemo(
    () =>
      Object.entries(SoftwareStatus)
        .filter(([, v]) => typeof v === "number")
        .map(([, v]) => ({
          label: SoftwareStatusLabel[v as SoftwareStatus],
          value: v as SoftwareStatus,
        })),
    [],
  );

  const transformFormDataToServerFormat = (
    formValues: IForm,
    productId: number,
    customerId?: number,
  ) => {
    console.log("customerId ====>>>>> ", customerId);

    if (customerId === undefined || customerId === null) {
      toast.warning("⚠️ شناسه مشتری موجود نیست");
      return;
    }

    const centerDetailsType =
      formValues.centerDetailsType?.map((item) => ({
        centerDetailsType: item.value,
      })) ?? [];

    const departmentType =
      formValues.departmentType?.map((item) => ({
        departmentType: item.value,
      })) ?? [];

    const softwareStatus =
      formValues.softwareStatus?.map((item) => ({
        softwareStatus: item.value,
        id: 0,
      })) ?? [];

    return {
      id: productId,
      customerId: customerId,
      products: [
        {
          id: productId,
          centerType: formValues.centerType || 0,
          centerDetailsType: centerDetailsType,
          departmentType: departmentType,
          softwareStatus: softwareStatus,
          managementFollowUp: formValues.managementFollowUp,
          centerName: "",
          parsiztebId: "",
          backend_Version: "",
          front_Version: "",
          lastDeployDate: new Date().toISOString(),
          parsizLicenseId: 0,
          serviceType: 0,
          serverType: 0,
          deploymentType: 0,
          purchaseDate: new Date().toISOString(),
          smsPrivateLineNumber: "",
          smsUserName: "",
          smsPassword: "",
          payments: [],
        },
      ],
    };
  };

  const defaultValues = useMemo(() => {
    if (!data) {
      return {
        centerType: null,
        centerDetailsType: [],
        departmentType: [],
        softwareStatus: [],
        managementFollowUp: false,
      };
    }

    return {
      centerType: data.centerType ?? null,
      centerDetailsType: normalizeOptions(
        data.centerDetailsType,
        CenterDetailsTypesLabel as Record<number, string>,
        Array.isArray(data.centerDetailsType) &&
          data.centerDetailsType.length > 0 &&
          typeof data.centerDetailsType[0] === "object" &&
          "centerDetailsType" in data.centerDetailsType[0]
          ? "centerDetailsType"
          : undefined,
      ) as IForm["centerDetailsType"],
      departmentType: normalizeOptions(
        data.departmentType,
        DepartmentTypesLabel as Record<number, string>,
        Array.isArray(data.departmentType) &&
          data.departmentType.length > 0 &&
          typeof data.departmentType[0] === "object" &&
          "departmentType" in data.departmentType[0]
          ? "departmentType"
          : undefined,
      ) as IForm["departmentType"],
      softwareStatus: normalizeOptions(
        data.softwareStatus,
        SoftwareStatusLabel as Record<number, string>,
        Array.isArray(data.softwareStatus) &&
          data.softwareStatus.length > 0 &&
          typeof data.softwareStatus[0] === "object" &&
          "softwareStatus" in data.softwareStatus[0]
          ? "softwareStatus"
          : undefined,
      ) as IForm["softwareStatus"],
      managementFollowUp: data.managementFollowUp ?? false,
    };
  }, [data]);

  const form = useForm<IForm>({
    resolver: zodResolver(EditProductSchema),
    defaultValues,
  });

  const {
    handleSubmit,
    reset,
    control,
    formState: { errors },
    getValues,
  } = form;

  const { isPending, onSubmit } = useAbortableCall(
    async (values: IForm, { signal }) => {
      if (!productId) {
        toast.error("شناسه محصول یافت نشد");
        console.error("❌ productId is undefined or null");
        return;
      }

      if (!customerId) {
        toast.warning("⚠️ شناسه مشتری موجود نیست");
        return;
      }

      console.log("📤 Sending data with:", { customerId, productId });

      const requestData = transformFormDataToServerFormat(
        values,
        productId,
        customerId,
      );

      console.log("📦 Request data:", JSON.stringify(requestData, null, 2));

      const { message } = await editProduct(requestData, {
        signal,
      });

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
    if (open && data) {
      const normalizedData = {
        centerType: data.centerType ?? null,
        centerDetailsType: normalizeOptions(
          data.centerDetailsType,
          CenterDetailsTypesLabel as Record<number, string>,
          Array.isArray(data.centerDetailsType) &&
            data.centerDetailsType.length > 0 &&
            typeof data.centerDetailsType[0] === "object" &&
            "centerDetailsType" in data.centerDetailsType[0]
            ? "centerDetailsType"
            : undefined,
        ),
        departmentType: normalizeOptions(
          data.departmentType,
          DepartmentTypesLabel as Record<number, string>,
          Array.isArray(data.departmentType) &&
            data.departmentType.length > 0 &&
            typeof data.departmentType[0] === "object" &&
            "departmentType" in data.departmentType[0]
            ? "departmentType"
            : undefined,
        ),
        softwareStatus: normalizeOptions(
          data.softwareStatus,
          SoftwareStatusLabel as Record<number, string>,
          Array.isArray(data.softwareStatus) &&
            data.softwareStatus.length > 0 &&
            typeof data.softwareStatus[0] === "object" &&
            "softwareStatus" in data.softwareStatus[0]
            ? "softwareStatus"
            : undefined,
        ),
        managementFollowUp: data.managementFollowUp ?? false,
      };

      reset(normalizedData as IForm);
      console.log("🔄 Form reset with:", normalizedData);
    }
  }, [open, data, reset]);

  const onError = (err: any) => {
    console.error("❌ Form validation error:", err);
  };

  return (
    <DialogUI onClose={onClose} maxWidth="md" open={open}>
      <FormProvider {...form}>
        <form
          onSubmit={handleSubmit(onSubmit as any, onError)}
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
                      onChange={(_, checked) => field.onChange(checked)}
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
                const values = getValues();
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
