import { useEffect, useMemo, useState } from "react";
import { Card } from "@mui/material";
import { useForm } from "react-hook-form";

import { CenterTypes, CenterTypesLabel } from "@/shared/constants/enums/centerTypes";
import {
  CenterDetailsTypes,
  CenterDetailsTypesLabel,
} from "@/shared/constants/enums/centerDetailsTypes";
import {
  DepartmentTypes,
  DepartmentTypesLabel,
} from "@/shared/constants/enums/departmentTypes";
import {
  DeploymentTypes,
  DeploymentTypesLabel,
} from "@/shared/constants/enums/deploymentTypes";
import { ServerTypes, ServerTypesLabel } from "@/shared/constants/enums/serverTypes";
import { ServiceTypes, ServiceTypesLabel } from "@/shared/constants/enums/serviceTypes";
import { ICONS } from "@/shared/constants/icons";
import { EditableAutocomplete } from "@/features/employee/pages/SalesProspect/pages/details/components/EditableAutocomplete";
import { EditableField } from "@/features/employee/pages/SalesProspect/pages/details/components/editableField";
import { useAbortableCall } from "@/shared/hooks/useAbortableCall";
import { IAutoCompleteUIOptions } from "@/shared/ui/autoCompleteUI";
import { ButtonUI } from "@/shared/ui/buttonUI";
import { EditableDatePicker } from "@/shared/ui/datePicker/EditableDatePicker";
import { SubmitButtons } from "@/shared/ui/submitButtons";
import toast from "@/shared/ui/toast";
import { TooltipUI } from "@/shared/ui/tooltipUI";
import { editProduct } from "@/shared/modules/customers/services";
import { IGetCustomerResponse } from "@/shared/modules/customers/services/models/getCustomer";

import { SoftwareStatusStage } from "../softwareStatusStage";
import { EditableMultipleAutocomplete } from "../editableMultipleAutocomplete";
import EditProductModal from "./editProductModal";

type Option = IAutoCompleteUIOptions<string, number>;

interface ProductFormValues {
  centerType?: number;
  serverType?: number;
  serviceType?: number;
  deploymentType?: number;
  parsiztebId: string;
  parsizLicenseId: string;
  purchaseDate?: string;
  centerDetailsType: Option[];
  departmentType: Option[];
  posDeviceIPAddress: string;
  terminalNumber: string;
  psbCompanyName: string;
}

interface productItemProps {
  title: string;
  customer: IGetCustomerResponse | null;
  refreshKey: any;
  onActivityChange: any;
  onSaved: () => void;
}

const buildEnumOptions = <T extends number>(
  enumObject: object,
  labelMap: Record<T, string>,
): Option[] =>
  Object.entries(enumObject)
    .filter(([, value]) => typeof value === "number")
    .map(([, value]) => ({
      label: labelMap[value as T],
      value: value as T,
    }));

const centerTypesOptions = buildEnumOptions(
  CenterTypes,
  CenterTypesLabel as Record<CenterTypes, string>,
);
const serverTypesOptions = buildEnumOptions(
  ServerTypes,
  ServerTypesLabel as Record<ServerTypes, string>,
);
const serviceTypesOptions = buildEnumOptions(
  ServiceTypes,
  ServiceTypesLabel as Record<ServiceTypes, string>,
);
const deploymentTypesOptions = buildEnumOptions(
  DeploymentTypes,
  DeploymentTypesLabel as Record<DeploymentTypes, string>,
);
const centerDetailsTypesOptions = buildEnumOptions(
  CenterDetailsTypes,
  CenterDetailsTypesLabel as Record<CenterDetailsTypes, string>,
);
const departmentTypesOptions = buildEnumOptions(
  DepartmentTypes,
  DepartmentTypesLabel as Record<DepartmentTypes, string>,
);

const toSafeISO = (date: unknown): string | undefined => {
  if (!date) return undefined;

  try {
    return new Date(date as string).toISOString();
  } catch {
    return undefined;
  }
};

const extractEnumValue = (value: unknown, nestedKey: string): number | null => {
  if (value === null || value === undefined) return null;

  if (typeof value === "number") return value;

  if (typeof value === "object" && nestedKey in (value as object)) {
    const nestedValue = (value as Record<string, unknown>)[nestedKey];
    return typeof nestedValue === "number" ? nestedValue : null;
  }

  const numericValue = Number(value);
  return Number.isFinite(numericValue) ? numericValue : null;
};

const buildSelectedOptions = (
  values: unknown,
  nestedKey: string,
  options: Option[],
): Option[] => {
  if (!Array.isArray(values)) return [];

  return values
    .map((value) => {
      const enumValue = extractEnumValue(value, nestedKey);
      if (enumValue === null) return null;

      return (
        options.find((option) => option.value === enumValue) ?? {
          label: String(enumValue),
          value: enumValue,
        }
      );
    })
    .filter((option): option is Option => option !== null);
};

const buildDefaultValues = (product: any): ProductFormValues => ({
  centerType: product?.centerType ?? undefined,
  serverType: product?.serverType ?? undefined,
  serviceType: product?.serviceType ?? undefined,
  deploymentType: product?.deploymentType ?? undefined,
  parsiztebId: product?.parsiztebId ?? "",
  parsizLicenseId:
    product?.parsizLicenseId === null ||
    product?.parsizLicenseId === undefined ||
    product?.parsizLicenseId === 0
      ? ""
      : String(product.parsizLicenseId),
  purchaseDate: toSafeISO(product?.purchaseDate),
  centerDetailsType: buildSelectedOptions(
    product?.centerDetailsType,
    "centerDetailsType",
    centerDetailsTypesOptions,
  ),
  departmentType: buildSelectedOptions(
    product?.departmentType,
    "departmentType",
    departmentTypesOptions,
  ),
  posDeviceIPAddress: product?.posDeviceIPAddress ?? "",
  terminalNumber: product?.terminalNumber ?? "",
  psbCompanyName: product?.psbCompanyName ?? "",
});

const mapSoftwareStatus = (values: unknown) => {
  if (!Array.isArray(values)) return [];

  return values
    .map((item) => {
      if (item && typeof item === "object") {
        const status = item as Record<string, any>;
        const softwareStatus = status.softwareStatus ?? status.key;

        if (softwareStatus === null || softwareStatus === undefined) return null;

        return {
          softwareStatus,
          id: status.id ?? 0,
        };
      }

      if (item === null || item === undefined) return null;

      return { softwareStatus: item, id: 0 };
    })
    .filter((item): item is { softwareStatus: number; id: number } => item !== null);
};

const buildProductPayload = (
  values: ProductFormValues,
  product: any,
  customer: IGetCustomerResponse | null,
  productId?: number,
) => {
  const paymentSource =
    Array.isArray(product?.payments) && product.payments.length > 0
      ? product.payments
      : [{}];

  const payments = paymentSource.map((payment: any, index: number) => ({
    psbName: payment?.psbName ?? "",
    description: payment?.description ?? "",
    posDeviceIPAddress:
      index === 0
        ? values.posDeviceIPAddress
        : payment?.posDeviceIPAddress ?? "",
    terminalNumber:
      index === 0 ? values.terminalNumber : payment?.terminalNumber ?? "",
    paymentMethod: payment?.paymentMethod ?? 1,
  }));

  return {
    customerId: customer?.customerId ?? product?.customerId,
    products: [
      {
        centerName: product?.centerName ?? customer?.centerName ?? "",
        parsiztebId: values.parsiztebId ?? "",
        backend_Version: product?.backend_Version ?? "",
        front_Version: product?.front_Version ?? "",
        lastDeployDate: product?.lastDeployDate ?? new Date().toISOString(),
        parsizLicenseId: values.parsizLicenseId
          ? Number(values.parsizLicenseId)
          : null,
        centerType: values.centerType ?? 0,
        serviceType: values.serviceType ?? 0,
        serverType: values.serverType ?? 0,
        deploymentType: values.deploymentType ?? 0,
        purchaseDate:
          values.purchaseDate ??
          product?.purchaseDate ??
          new Date().toISOString(),
        smsPrivateLineNumber:
          product?.smsPrivateLineNumber ?? customer?.smsPrivateLineNumber ?? "",
        smsUserName: product?.smsUserName ?? customer?.smsUserName ?? "",
        smsPassword: product?.smsPassword ?? customer?.smsPassword ?? "",
        centerDetailsType: values.centerDetailsType.map((option) => ({
          centerDetailsType: option.value,
        })),
        departmentType: values.departmentType.map((option) => ({
          departmentType: option.value,
        })),
        payments,
        id: productId ?? 0,
        softwareStatus: mapSoftwareStatus(product?.softwareStatus),
        posDeviceIPAddress: values.posDeviceIPAddress ?? "",
        terminalNumber: values.terminalNumber ?? "",
        psbCompanyName: values.psbCompanyName ?? "",
      },
    ],
  };
};

export default function ParsizTebProduct({
  customer,
  onSaved,
}: productItemProps) {
  const [isShowEditProductModal, setIsShowEditProductModal] = useState(false);

  const normalizedProduct = useMemo(() => {
    if (Array.isArray(customer?.parsizTebProducts)) {
      return customer.parsizTebProducts[0] ?? null;
    }

    return customer?.parsizTebProducts ?? null;
  }, [customer]);

  const productId =
    normalizedProduct?.id ?? normalizedProduct?.productId ?? undefined;

  const {
    control,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<ProductFormValues>({
    defaultValues: buildDefaultValues(normalizedProduct),
  });

  useEffect(() => {
    reset(buildDefaultValues(normalizedProduct));
  }, [normalizedProduct, reset]);

  const { isPending, onSubmit } = useAbortableCall(
    async (values: ProductFormValues, { signal }) => {
      if (!customer?.customerId) {
        toast.warning("شناسه مشتری موجود نیست");
        return;
      }

      const { message } = await editProduct(
        buildProductPayload(values, normalizedProduct, customer, productId),
        { signal },
      );

      return message;
    },
    (message) => {
      if (message) toast.success(message);
      onSaved();
    },
    (error) => {
      console.error("ERROR_EDITING_PRODUCT", error);
      toast.error("ویرایش اطلاعات محصول با خطا مواجه شد");
    },
  );

  const fieldProps = { control, errors };

  return (
    <div className="bg-gray-100 p-4 rounded-lg flex justify-between items-start flex-row-reverse">
      <div className="flex items-center gap-1">
        <TooltipUI title="ویرایش کامل محصول">
          <ButtonUI
            type="button"
            className="!min-w-fit !p-1.5 !bg-transparent disabled:!bg-gray-300/50 opacity-60 hover:opacity-100 !border !border-gray-300 !shadow-sm"
            onClick={() => {
              setIsShowEditProductModal(true);
            }}
          >
            <ICONS.Edit className="size-5 text-sky-600" />
          </ButtonUI>
        </TooltipUI>
      </div>

      <form onSubmit={handleSubmit(onSubmit)} className="w-full">
        <div className="w-full grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-x-6 gap-y-3 my-3">
          <EditableAutocomplete
            label="نوع مرکز:"
            value={normalizedProduct?.centerType ?? undefined}
            name="centerType"
            options={centerTypesOptions}
            getDisplayValue={(value) =>
              CenterTypesLabel[Number(value) as CenterTypes] ?? String(value)
            }
            {...fieldProps}
          />

          <EditableAutocomplete
            label="نوع سرور:"
            value={normalizedProduct?.serverType ?? undefined}
            name="serverType"
            options={serverTypesOptions}
            getDisplayValue={(value) =>
              ServerTypesLabel[Number(value) as ServerTypes] ?? String(value)
            }
            {...fieldProps}
          />

          <EditableAutocomplete
            label="نوع سرویس:"
            value={normalizedProduct?.serviceType ?? undefined}
            name="serviceType"
            options={serviceTypesOptions}
            getDisplayValue={(value) =>
              ServiceTypesLabel[Number(value) as ServiceTypes] ?? String(value)
            }
            {...fieldProps}
          />

          <EditableField
            label="شناسه مرکز در پارسیزطب:"
            value={normalizedProduct?.parsiztebId ?? ""}
            name="parsiztebId"
            {...fieldProps}
          />

          <EditableField
            label="شناسه مشتری در سامانه لایسنس:"
            value={
              normalizedProduct?.parsizLicenseId
                ? String(normalizedProduct.parsizLicenseId)
                : ""
            }
            name="parsizLicenseId"
            type="number"
            {...fieldProps}
          />

          <EditableDatePicker
            label="تاریخ خرید نرم افزار:"
            value={toSafeISO(normalizedProduct?.purchaseDate)}
            name="purchaseDate"
            {...fieldProps}
          />

          <EditableMultipleAutocomplete
            label="جزئیات مرکز:"
            value={buildSelectedOptions(
              normalizedProduct?.centerDetailsType,
              "centerDetailsType",
              centerDetailsTypesOptions,
            )}
            name="centerDetailsType"
            options={centerDetailsTypesOptions}
            {...fieldProps}
          />

          <EditableMultipleAutocomplete
            label="جزئیات بخش های مرکز:"
            value={buildSelectedOptions(
              normalizedProduct?.departmentType,
              "departmentType",
              departmentTypesOptions,
            )}
            name="departmentType"
            options={departmentTypesOptions}
            {...fieldProps}
          />

          <EditableAutocomplete
            label="وضعیت استقرار:"
            value={normalizedProduct?.deploymentType ?? undefined}
            name="deploymentType"
            options={deploymentTypesOptions}
            getDisplayValue={(value) =>
              DeploymentTypesLabel[Number(value) as DeploymentTypes] ??
              String(value)
            }
            {...fieldProps}
          />

          <EditableField
            label="IP دستگاه POS:"
            value={normalizedProduct?.posDeviceIPAddress ?? ""}
            name="posDeviceIPAddress"
            {...fieldProps}
          />

          <EditableField
            label="شماره ترمینال:"
            value={normalizedProduct?.terminalNumber ?? ""}
            name="terminalNumber"
            {...fieldProps}
          />

          <EditableField
            label="نام شرکت PSB:"
            value={normalizedProduct?.psbCompanyName ?? ""}
            name="psbCompanyName"
            {...fieldProps}
          />
        </div>

        <Card title="وضعیت بهرهبرداری">
          <SoftwareStatusStage customer={normalizedProduct} />
        </Card>

        <div className="flex justify-end border-t border-gray-200 mt-4 pt-3">
          <SubmitButtons
            isShowCancelBtn={false}
            loading={isPending}
            disabled={isPending}
          />
        </div>
      </form>

      {isShowEditProductModal && (
        <EditProductModal
          onClose={() => {
            setIsShowEditProductModal(false);
          }}
          open={isShowEditProductModal}
          initialData={customer?.parsizTebProducts}
          customerId={customer?.customerId}
          productId={productId}
        />
      )}
    </div>
  );
}
