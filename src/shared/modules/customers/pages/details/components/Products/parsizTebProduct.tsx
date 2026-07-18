import { Card } from "@mui/material";
import { SoftwareStatusStage } from "../softwareStatusStage";
import { useMemo, useState } from "react";
import { CenterTypesLabel } from "@/shared/constants/enums/centerTypes";
import { ServerTypesLabel } from "@/shared/constants/enums/serverTypes";
import { ServiceTypesLabel } from "@/shared/constants/enums/serviceTypes";
import { TooltipUI } from "@/shared/ui/tooltipUI";
import { PopoverCol } from "@/shared/ui/popoverCol";
import { CenterDetailsTypesLabel } from "@/shared/constants/enums/centerDetailsTypes";
import { DepartmentTypesLabel } from "@/shared/constants/enums/departmentTypes";
import { DeploymentTypesLabel } from "@/shared/constants/enums/deploymentTypes";
import { IGetCustomerResponse } from "@/shared/modules/customers/services/models/getCustomer";
import { ICONS } from "@/shared/constants/icons";
import { ButtonUI } from "@/shared/ui/buttonUI";
import EditProductModal from "./editProductModal";
import { ToShamsiDate } from "@/shared/lib/helper/dateTimeHelper";

interface productItemProps {
  title: string;
  customer: IGetCustomerResponse | null;
  refreshKey: any;
  onActivityChange: any;
}

export default function ParsizTebProduct({ customer }: productItemProps) {
  const [isShowEditProductModal, setIsShowEditProductModal] = useState(false);

  const normalizedCustomer = useMemo(() => {
    if (Array.isArray(customer?.parsizTebProducts)) {
      return customer.parsizTebProducts[0] ?? null;
    }

    return customer?.parsizTebProducts ?? null;
  }, [customer]);

  // useEffect(() => {
  //   console.log("customer", customer?.parsizTebProducts);
  // }, [customer]);

  const formatDateSafely = (date: string | null | undefined) => {
    if (!date) return "ثبت نشده";

    try {
      return ToShamsiDate(date, "fullDate");
    } catch {
      return "تاریخ نامعتبر";
    }
  };

  return (
    <div className="bg-gray-100 p-4 rounded-lg flex justify-between items-start flex-row-reverse">
      <TooltipUI title="ویرایش">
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

      <div className="w-full flex flex-col gap-2">
        {/* Info */}
        <div className="w-full grid grid-cols-4 gap-2 my-5">
          <div className="flex items-center justify-center gap-x-1.5">
            <p className="text-gray-500">نوع مرکز:</p>
            <p>
              {normalizedCustomer?.centerType !== null
                ? CenterTypesLabel[normalizedCustomer?.centerType]
                : "ثبت نشده"}
            </p>
          </div>
          <div className="flex items-center justify-center gap-x-1.5">
            <p className="text-gray-500">نوع سرور:</p>
            <p>
              {normalizedCustomer?.serverType !== null
                ? ServerTypesLabel[normalizedCustomer?.serverType]
                : "ثبت نشده"}
            </p>
          </div>
          <div className="flex items-center justify-center gap-x-1.5">
            <p className="text-gray-500">نوع سرویس:</p>
            <p>
              {normalizedCustomer?.serviceType !== null
                ? ServiceTypesLabel[normalizedCustomer?.serviceType]
                : "ثبت نشده"}
            </p>
          </div>
          <div className="flex items-center justify-center gap-x-1.5">
            <p className="text-gray-500">شناسه مرکز در پارسیزطب:</p>
            <TooltipUI
              title={normalizedCustomer?.parsizLicenseId ?? "ثبت نشده"}
            >
              <span>
                {normalizedCustomer?.parsizLicenseId
                  ? `${normalizedCustomer?.parsizLicenseId}`
                  : "ثبت نشده"}
              </span>
            </TooltipUI>
          </div>
          <div className="flex items-center justify-center gap-x-1.5">
            <p className="text-gray-500">تاریخ خرید نرم افزار:</p>
            <p>{formatDateSafely(normalizedCustomer?.purchaseDate)}</p>
          </div>
          <div className="flex items-center justify-center gap-x-1.5">
            <p className="text-gray-500">جزئیات مرکز:</p>
            <PopoverCol
              title={
                normalizedCustomer?.centerDetailsType?.length > 0
                  ? normalizedCustomer.centerDetailsType
                      .map((t) => CenterDetailsTypesLabel[t])
                      .join(", ")
                  : "ثبت نشده"
              }
              maxLengthValue={20}
            />
          </div>
          <div className="flex items-center justify-center gap-x-1.5">
            <p className="text-gray-500">جزئیات بخش های مرکز:</p>
            <PopoverCol
              title={
                normalizedCustomer?.departmentType?.length > 0
                  ? normalizedCustomer.departmentType
                      .map((t) => DepartmentTypesLabel[t])
                      .join(", ")
                  : "ثبت نشده"
              }
              maxLengthValue={20}
            />
          </div>
          <div className="flex items-center justify-center gap-x-1.5">
            <p className="text-gray-500">وضعیت استقرار:</p>
            <p>
              {normalizedCustomer?.deploymentType !== null
                ? DeploymentTypesLabel[normalizedCustomer?.deploymentType]
                : "ثبت نشده"}
            </p>
          </div>
          <div className="flex items-center justify-center gap-x-1.5">
            <p className="text-gray-500">IP دستگاه POS:</p>
            <p>{normalizedCustomer?.posDeviceIPAddress ?? "ثبت نشده"}</p>
          </div>
          <div className="flex items-center justify-center gap-x-1.5">
            <p className="text-gray-500">شماره ترمینال:</p>
            <p>{normalizedCustomer?.terminalNumber ?? "ثبت نشده"}</p>
          </div>
          <div className="flex items-center justify-center gap-x-1.5">
            <p className="text-gray-500">نام شرکت PSB:</p>
            <p>{normalizedCustomer?.psbCompanyName ?? "ثبت نشده"}</p>
          </div>
        </div>

        <Card title="وضعیت بهره برداری">
          <SoftwareStatusStage customer={normalizedCustomer} />
        </Card>
      </div>

      {isShowEditProductModal && (
        <EditProductModal
          onClose={() => {
            setIsShowEditProductModal(false);
          }}
          open={isShowEditProductModal}
          initialData={customer?.parsizTebProducts}
          customerId={customer?.customerId}
          productId={
            normalizedCustomer?.id ?? normalizedCustomer?.productId ?? undefined
          }
        />
      )}
    </div>
  );
}
