import {
  CenterDetailsTypes,
  ICenterDetailsTypesLabel,
} from "@/shared/constants/enums/centerDetailsTypes";
import { CenterTypes } from "@/shared/constants/enums/centerTypes";
import {
  DepartmentTypes,
  IDepartmentTypesLabel,
} from "@/shared/constants/enums/departmentTypes";
import {
  ISoftwareStatusLabel,
  SoftwareStatus,
} from "@/shared/constants/enums/softwareStatus";
import { ServiceTypes } from "@/shared/constants/enums/serviceTypes";
import { ServerTypes } from "@/shared/constants/enums/serverTypes";
import { DeploymentTypes } from "@/shared/constants/enums/deploymentTypes";
import { PaymentMethods } from "@/shared/constants/enums/paymentMethods";
import { z } from "zod";
import { DayValue } from "@hassanmojab/react-modern-calendar-datepicker";

export const EditProductSchema = z.object({
  centerType: z.enum(CenterTypes, "نوع مرکز را تعیین کنید").nullable(),
  centerDetailsType: z
    .array(
      z.object({
        label: z.custom<ICenterDetailsTypesLabel>(),
        value: z.enum(CenterDetailsTypes, "جزئیات مرکز را انتخاب کنید"),
      }),
    )
    .nullable(),
  departmentType: z
    .array(
      z.object({
        label: z.custom<IDepartmentTypesLabel>(),
        value: z.enum(DepartmentTypes, "نوع بخش را تعیین کنید"),
      }),
    )
    .nullable(),
  softwareStatus: z
    .array(
      z.object({
        label: z.custom<ISoftwareStatusLabel>(),
        value: z.enum(SoftwareStatus, "وضعیت نرم افزار را تعیین کنید"),
      }),
    )
    .min(1, "وضعیت نرم افزار را تعیین کنید"),
  // softwareStatus: z.array(z.number()).min(1, "وضعیت نرم افزار را تعیین کنید"),
  managementFollowUp: z.boolean(),
  purchaseDate: z
    .custom<DayValue>((data) => data, {
      error: "تاریخ خرید را انتخاب کنید",
    })
    .nullable()
    .optional(),
  parsiztebId: z.string().nullable().optional(),
  parsizLicenseId: z.string().nullable().optional(),
  serviceType: z.enum(ServiceTypes, "نوع سرویس را تعیین کنید").nullable(),
  serverType: z.enum(ServerTypes, "نوع سرور را تعیین کنید").nullable(),
  deploymentType: z
    .enum(DeploymentTypes, "وضعیت استقرار را تعیین کنید")
    .nullable(),
  payments: z
    .array(
      z.object({
        psbName: z.string().nullable().optional(),
        description: z.string().nullable().optional(),
        posDeviceIPAddress: z.string().nullable().optional(),
        terminalNumber: z.string().nullable().optional(),
        paymentMethod: z.enum(PaymentMethods, "درگاه پرداخت را انتخاب کنید"),
      }),
    )
    .nullable()
    .optional(),
});
