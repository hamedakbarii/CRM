import { Card } from "@mui/material";
import { SoftwareStatusStage } from "../softwareStatusStage";
import { useEffect } from "react";
import { CenterTypesLabel } from "@/shared/constants/enums/centerTypes";
import { ServerTypesLabel } from "@/shared/constants/enums/serverTypes";
import { ServiceTypesLabel } from "@/shared/constants/enums/serviceTypes";
import { TooltipUI } from "@/shared/ui/tooltipUI";
import { ToShamsiDate } from "@/shared/lib/helper/dateTimeHelper";
import { PopoverCol } from "@/shared/ui/popoverCol";
import { CenterDetailsTypesLabel } from "@/shared/constants/enums/centerDetailsTypes";
import { DepartmentTypesLabel } from "@/shared/constants/enums/departmentTypes";
import { DeploymentTypesLabel } from "@/shared/constants/enums/deploymentTypes";

interface productItemProps {
  title: string;
  customer: any;
  refreshKey: any;
  onActivityChange: any;
}

export default function ParsizTebProduct({ customer }: productItemProps) {
  useEffect(() => {
    console.log("--cp", customer);
  }, [customer]);

  return (
    <div className="bg-gray-100 p-4 rounded-lg">
      <div className="flex flex-col gap-2">
        {/* Info */}
        <div className="w-full grid grid-cols-4 gap-2 my-5">
          <div className="flex items-center justify-center gap-x-1.5">
            <p>نام مرکز:</p>
            <p className="font-semibold">{customer.centerName ?? "ثبت نشده"}</p>
          </div>
          <div className="flex items-center justify-center gap-x-1.5">
            <p>نوع مرکز:</p>
            <p className="font-semibold">
              {customer.centerType !== null
                ? CenterTypesLabel[customer.centerType]
                : "ثبت نشده"}
            </p>
          </div>
          <div className="flex items-center justify-center gap-x-1.5">
            <p>نوع سرور:</p>
            <p className="font-semibold">
              {customer.serverType !== null
                ? ServerTypesLabel[customer.serverType]
                : "ثبت نشده"}
            </p>
          </div>
          <div className="flex items-center justify-center gap-x-1.5">
            <p>نوع سرویس:</p>
            <p className="font-semibold">
              {customer.serviceType !== null
                ? ServiceTypesLabel[customer.serviceType]
                : "ثبت نشده"}
            </p>
          </div>
          <div className="flex items-center justify-center gap-x-1.5">
            <p>شناسه مرکز در پارسیزطب:</p>
            <TooltipUI title={customer.uniqId ?? "ثبت نشده"}>
              <span className="font-semibold">
                {customer.uniqId
                  ? `${customer.uniqId.slice(0, 10)}...`
                  : "ثبت نشده"}
              </span>
            </TooltipUI>
          </div>
          <div className="flex items-center justify-center gap-x-1.5">
            <p>تاریخ خرید نرم افزار:</p>
            <p className="font-semibold">
              {customer.purchaseDate
                ? ToShamsiDate(customer.purchaseDate, "fullDate")
                : "ثبت نشده"}
            </p>
          </div>
          <div className="flex items-center justify-center gap-x-1.5">
            <p>جزئیات مرکز:</p>
            <PopoverCol
              title={
                customer.centerDetailsType
                  ? customer.centerDetailsType
                      .map((t) => CenterDetailsTypesLabel[t])
                      .join(", ")
                  : "ثبت نشده"
              }
              maxLengthValue={20}
              className="font-semibold"
            />
          </div>
          <div className="flex items-center justify-center gap-x-1.5">
            <p>جزئیات بخش های مرکز:</p>
            <PopoverCol
              title={
                customer.departmentType
                  ? customer.departmentType
                      .map((t) => DepartmentTypesLabel[t])
                      .join(", ")
                  : "ثبت نشده"
              }
              maxLengthValue={20}
              className="font-semibold"
            />
          </div>
          <div className="flex items-center justify-center gap-x-1.5">
            <p>وضعیت استقرار:</p>
            <p className="font-semibold">
              {customer.deploymentType !== null
                ? DeploymentTypesLabel[customer.deploymentType]
                : "ثبت نشده"}
            </p>
          </div>
          <div className="flex items-center justify-center gap-x-1.5">
            <p>IP دستگاه POS:</p>
            <p className="font-semibold">
              {customer.posDeviceIPAddress ?? "ثبت نشده"}
            </p>
          </div>
          <div className="flex items-center justify-center gap-x-1.5">
            <p>شماره ترمینال:</p>
            <p className="font-semibold">
              {customer.terminalNumber ?? "ثبت نشده"}
            </p>
          </div>
          <div className="flex items-center justify-center gap-x-1.5">
            <p>نام شرکت PSB:</p>
            <p className="font-semibold">
              {customer.psbCompanyName ?? "ثبت نشده"}
            </p>
          </div>
        </div>

        <Card title="وضعیت بهره برداری">
          <SoftwareStatusStage customer={customer} />
        </Card>
      </div>
    </div>
  );
}
