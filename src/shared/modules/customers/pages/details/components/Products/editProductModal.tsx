// editProductModal.tsx
import { useEffect, useMemo, useState } from "react";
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
import { useAbortableCall } from "@/shared/hooks/useAbortableCall";
import { editProduct, getCustomer } from "../../../../services";
import toast from "@/shared/ui/toast";
import { EditProductSchema } from "./schema";
import { IGetCustomerResponse } from "@/shared/modules/customers/services/models/getCustomer";
import { ProductInfo } from "../../../shared/ui/productInfo";
import { ATMInfo } from "../../../shared/ui/atmInfo";
import { convertISOToDayValue } from "@/shared/lib/helper/dateTimeHelper";

type IForm = z.infer<typeof EditProductSchema>;

interface EditProductModalProps {
  onClose: () => void;
  open: boolean;
  initialData?: any;
  customerId?: number;
  productId?: number;
}

const isValidDate = (date: any): boolean => {
  if (!date) return false;

  try {
    const d = new Date(date);
    if (isNaN(d.getTime())) return false;

    const year = d.getFullYear();
    // محدوده سال‌های معتبر (1900 تا 2100)
    if (year < 1900 || year > 2100) return false;

    return true;
  } catch {
    return false;
  }
};

const safeConvertISOToDayValue = (date: any) => {
  if (!date) return null;

  try {
    if (!isValidDate(date)) {
      console.warn("Invalid date detected:", date);
      return null;
    }

    const result = convertISOToDayValue(date);
    return result;
  } catch (error) {
    console.error("Error converting date:", date, error);
    return null;
  }
};

const getValidPurchaseDateForServer = (formValues: any, existingData: any) => {
  if (formValues.purchaseDate) {
    const { year, month, day } = formValues.purchaseDate;
    const dateStr = `${year}-${String(month).padStart(2, "0")}-${String(day).padStart(2, "0")}`;
    const date = new Date(dateStr);

    if (!isNaN(date.getTime())) {
      const yearNum = date.getFullYear();
      if (yearNum >= 1900 && yearNum <= 2100) {
        return date.toISOString();
      }
    }
  }

  if (existingData?.purchaseDate && isValidDate(existingData.purchaseDate)) {
    return existingData.purchaseDate;
  }

  return new Date().toISOString();
};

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
  const [customer, setCustomer] = useState<IGetCustomerResponse | null>(null);

  const { onSubmit: getCustomerById } = useAbortableCall(
    async (id: number, { signal }) => {
      const { data } = await getCustomer(id, { signal });
      if (!data) return null;
      return data;
    },
    (data) => {
      setCustomer(data);
    },
    (error) => console.log("ERROR_IN_GETTING_CUSTOMER", error),
  );

  useEffect(() => {
    if (!open || !customerId) {
      // eslint-disable-next-line react-hooks/set-state-in-effect
      setCustomer(null);
      return;
    }

    void getCustomerById(customerId);
  }, [open, customerId]);

  const data = useMemo(() => {
    const source = customer?.parsizTebProducts ?? initialData;
    if (!source) return null;
    return Array.isArray(source) ? source[0] : source;
  }, [customer, initialData]);

  const resolvedCustomerId = useMemo(() => {
    const candidate = customerId ?? customer?.customerId ?? data?.customerId;
    return typeof candidate === "number" && Number.isFinite(candidate)
      ? candidate
      : undefined;
  }, [customerId, data]);

  const resolvedProductId = useMemo(() => {
    const candidate = productId ?? data?.id ?? data?.productId;
    return typeof candidate === "number" && Number.isFinite(candidate)
      ? candidate
      : undefined;
  }, [productId, data]);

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
    customerId?: number,
    productId?: number,
  ) => {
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

    const formValuesAny = formValues as any;

    const purchaseDate = getValidPurchaseDateForServer(formValuesAny, data);

    const payments = Array.isArray(formValuesAny.payments)
      ? formValuesAny.payments.map((payment: any) => ({
          psbName: payment?.psbName ?? "",
          description: payment?.description ?? "",
          posDeviceIPAddress: payment?.posDeviceIPAddress ?? "",
          terminalNumber: payment?.terminalNumber ?? "",
          paymentMethod: payment?.paymentMethod ?? 1,
        }))
      : Array.isArray(data?.payments)
        ? data.payments.map((payment: any) => ({
            psbName: payment?.psbName ?? "",
            description: payment?.description ?? "",
            posDeviceIPAddress: payment?.posDeviceIPAddress ?? "",
            terminalNumber: payment?.terminalNumber ?? "",
            paymentMethod: payment?.paymentMethod ?? 1,
          }))
        : [];

    return {
      customerId,
      products: [
        {
          centerName: data?.centerName ?? "",
          parsiztebId: formValuesAny.parsiztebId ?? data?.parsiztebId ?? "",
          backend_Version: data?.backend_Version ?? "",
          front_Version: data?.front_Version ?? "",
          lastDeployDate: data?.lastDeployDate ?? new Date().toISOString(),
          parsizLicenseId: (() => {
            const val = Number(
              formValuesAny.parsizLicenseId ?? data?.parsizLicenseId ?? 0,
            );
            return val === 0 ? null : val;
          })(),
          centerType: formValues.centerType || 0,
          serviceType: formValuesAny.serviceType ?? data?.serviceType ?? 0,
          serverType: formValuesAny.serverType ?? data?.serverType ?? 0,
          deploymentType:
            formValuesAny.deploymentType ?? data?.deploymentType ?? 0,
          purchaseDate: purchaseDate,
          smsPrivateLineNumber: data?.smsPrivateLineNumber ?? "",
          smsUserName: data?.smsUserName ?? "",
          smsPassword: data?.smsPassword ?? "",
          centerDetailsType,
          departmentType,
          payments,
          id: productId ?? 0,
          softwareStatus,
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
        purchaseDate: null,
        parsiztebId: null,
        parsizLicenseId: null,
        serviceType: null,
        serverType: null,
        deploymentType: null,
        payments: null,
      };
    }

    const safePurchaseDate = safeConvertISOToDayValue(data.purchaseDate);

    if (data.purchaseDate && !safePurchaseDate) {
      console.warn("⚠️ Invalid purchase date detected:", data.purchaseDate);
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
      purchaseDate: safePurchaseDate,
      parsiztebId: data.parsiztebId ?? null,
      parsizLicenseId: data.parsizLicenseId ?? null,
      serviceType: data.serviceType ?? null,
      serverType: data.serverType ?? null,
      deploymentType: data.deploymentType ?? null,
      payments: Array.isArray(data.payments) ? data.payments : null,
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
      if (!resolvedCustomerId) {
        toast.warning("⚠️ شناسه مشتری موجود نیست");
        return;
      }

      const requestData = transformFormDataToServerFormat(
        values,
        resolvedCustomerId,
        resolvedProductId,
      );

      if (!requestData) return;

      const { message } = await editProduct(requestData, { signal });

      return message;
    },
    (message) => {
      if (message) toast.success(message);
      onClose();
    },
    (error) => {
      console.error("ERROR_EDIT_PRODUCT", error);
    },
  );

  useEffect(() => {
    if (open && data) {
      const safePurchaseDate = safeConvertISOToDayValue(data.purchaseDate);

      if (data.purchaseDate && !safePurchaseDate) {
        console.warn(
          "⚠️ Invalid purchase date during reset:",
          data.purchaseDate,
        );
      }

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
        purchaseDate: safePurchaseDate,
        parsiztebId: data.parsiztebId ?? null,
        parsizLicenseId: data.parsizLicenseId ?? null,
        serviceType: data.serviceType ?? null,
        serverType: data.serverType ?? null,
        deploymentType: data.deploymentType ?? null,
        payments: Array.isArray(data.payments) ? data.payments : null,
      };

      reset(normalizedData as IForm);
      console.log("🔄 Form reset with:", normalizedData);
    }
  }, [open, data, reset]);

  const onError = (err: any) => {
    console.error("❌ Form validation error:", err);
  };

  return (
    <DialogUI
      onClose={onClose}
      maxWidth="md"
      open={open}
      title="ویرایش اطلاعات محصول"
    >
      <FormProvider {...form}>
        <form
          onSubmit={handleSubmit(onSubmit as any, onError)}
          className="grid grid-cols-2 sm:grid-cols-2 gap-3 px-6 pt-10 relative"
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

          <div className="w-full col-span-2">
            <ProductInfo />
          </div>

          <div className="w-full col-span-2">
            <ATMInfo />
          </div>

          <div className="col-span-2">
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
