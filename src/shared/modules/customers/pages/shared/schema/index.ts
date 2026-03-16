import { z } from "zod";

import { AccountType } from "@/shared/constants/enums/accountType";
import {
  ISoftwareStatusLabel,
  SoftwareStatus,
} from "@/shared/constants/enums/softwareStatus";
import {
  DepartmentTypes,
  IDepartmentTypesLabel,
} from "@/shared/constants/enums/departmentTypes";
import { CenterTypes } from "@/shared/constants/enums/centerTypes";
import { ServiceTypes } from "@/shared/constants/enums/serviceTypes";
import { ServerTypes } from "@/shared/constants/enums/serverTypes";
import { DeploymentTypes } from "@/shared/constants/enums/deploymentTypes";
import { PurchaseStatus } from "@/shared/constants/enums/purchaseStatus";
import { DayValue } from "@hassanmojab/react-modern-calendar-datepicker";
import {
  CenterDetailsTypes,
  ICenterDetailsTypesLabel,
} from "@/shared/constants/enums/centerDetailsTypes";
import { PaymentMethods } from "@/shared/constants/enums/paymentMethods";

const AddCustomerSchema = z.object({
  centerName: z.string("نام مرکز الزامیست").min(1, "نام مرکز الزامیست"),
  password: z.string().min(1, "رمز عبور را وارد کنید"),
  accountType: z.enum(AccountType, "نوع حساب رو انتخاب کنید"),
  userName: z.string("نام کاربری الزامیست").min(1, "نام کاربری الزامیست"),
  displayName: z
    .string("نام خلاصه مرکز الزامیست")
    .min(1, "نام خلاصه مرکز الزامیست"),
  logo: z
    .object({
      name: z.string(),
      type: z.string(),
      preview: z.string(),
      base64: z.string(),
      path: z.string(),
    })
    .or(z.string())
    .nullable(),
  province: z
    .object({
      label: z.string("استان را انتخاب کنید"),
      value: z.number("استان را انتخاب کنید"),
    })
    .nullable(),
  city: z
    .object({
      label: z.string("شهر را انتخاب کنید"),
      value: z.number("شهر را انتخاب کنید"),
    })
    .nullable(),
  uniqId: z.string().nullable(),
  address: z.string().nullable(),
  departmentType: z
    .array(
      z.object({
        label: z.custom<IDepartmentTypesLabel>(),
        value: z.enum(DepartmentTypes, "نوع بخش را تعیین کنید"),
      })
    )
    .nullable(),
  centerType: z.enum(CenterTypes, "نوع مرکز را تعیین کنید").nullable(),
  serviceType: z.enum(ServiceTypes, "نوع سرویس را تعیین کنید").nullable(),
  serverType: z.enum(ServerTypes, "نوع سرور را تعیین کنید").nullable(),
  deploymentType: z
    .enum(DeploymentTypes, "وضعیت استقرار را تعیین کنید")
    .nullable(),
  purchaseStatus: z
    .enum(PurchaseStatus, "وضعیت پردخت را تعیین کنید")
    .nullable(),
  phones: z.array(z.string()).nullable(),
  centerDetailsType: z
    .array(
      z.object({
        label: z.custom<ICenterDetailsTypesLabel>(),
        value: z.enum(CenterDetailsTypes, "جزئیات مرکز را انتخاب کنید"),
      })
    )
    .nullable(),
  purchaseDate: z.custom<DayValue>(
    (data) => {
      return data;
    },
    {
      error: "تاریخ خرید را انتخاب کنید",
    }
  ),
  psbCompanyName: z.string().nullable(),
  posDeviceIPAddress: z.string().nullable(),
  terminalNumber: z.string().nullable(),
  smsPrivateLineNumber: z.string().nullable(),
  smsUserName: z.string().nullable(),
  smsPassword: z.string().nullable(),
  managementFollowUp: z.boolean(),
  status: z.boolean(),
  nationalId: z.string().nullable(),
  registrationNumber: z.string().nullable(),
  files: z
    .array(
      z.object({
        id: z.number(),
        file: z.string(),
        fileName: z.string(),
        fileExtension: z.string(),
      })
    )
    .nullable(),
  guideName: z.string().nullable().optional(),
  guidePhone: z.string().nullable().optional(),
  sofwareStatus: z
    .array(
      z.object({
        label: z.custom<ISoftwareStatusLabel>(),
        value: z.enum(SoftwareStatus, "وضعیت نرم افزار را تعیین کنید"),
      })
    )
    .min(1, "وضعیت نرم افزار را تعیین کنید"),
  website: z.string().nullable().optional(),
  smsNumberNotification: z.string().nullable().optional(),
  dorsandeskUserName: z.string().nullable().optional(),
  dorsandeskPassword: z.string().nullable().optional(),
  anydeskUserName: z.string().nullable().optional(),
  anydeskPassword: z.string().nullable().optional(),
  ipServer: z.string().nullable().optional(),
  serverAdministratorUserName: z.string().nullable().optional(),
  serverAdministratorPassword: z.string().nullable().optional(),
  payments: z
    .array(
      z.object({
        psbName: z.string().nullable().optional(),
        description: z.string().nullable().optional(),
        posDeviceIPAddress: z.string().nullable().optional(),
        terminalNumber: z.string().nullable().optional(),
        paymentMethod: z.enum(PaymentMethods, "درگاه پرداخت را انتخاب کنید"),
      })
    )
    .nullable()
    .optional(),
});

export { AddCustomerSchema };
