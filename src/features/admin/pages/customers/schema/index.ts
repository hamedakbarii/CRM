import { z } from "zod";

import { AccountType } from "@/shared/constants/enums/accountType";
import { PictureTypes } from "@/shared/constants/enums/pictureTypes";
import { SoftwareStatus } from "@/shared/constants/enums/softwareStatus";
import { DepartmentTypes } from "@/shared/constants/enums/departmentTypes";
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

const AddCustomerSchema = z.object({
  name: z.string("نام الزامیست").min(1, "نام الزامیست"),
  accountType: z.enum(AccountType, "نوع حساب رو انتخاب کنید"),
  userName: z.string("نام کاربری الزامیست").min(1, "نام کاربری الزامیست"),
  picture: z
    .object({
      file: z
        .object({
          name: z.string(),
          type: z.string(),
          preview: z.string(),
          base64: z.string(),
          path: z.string(),
        })
        .or(z.string()),
      type: z.enum(PictureTypes, "نوع تصویر را انتخاب کنید"),
    })
    .nullable(),
  logo: z
    .object({
      file: z
        .object({
          name: z.string(),
          type: z.string(),
          preview: z.string(),
          base64: z.string(),
          path: z.string(),
        })
        .or(z.string()),
      type: z.enum(PictureTypes, "نوع تصویر را انتخاب کنید"),
    })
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
  centerName: z.string().nullable(),
  uniqId: z.string().nullable(),
  address: z.string().nullable(),
  guideName: z.string().nullable(),
  guidePhone: z.string().nullable(),
  sofwareStatus: z.enum(SoftwareStatus, "وضعیت نرم افزار را تعیین کنید"),
  departmentType: z.enum(DepartmentTypes, "نوع بخش را تعیین کنید"),
  centerType: z.enum(CenterTypes, "نوع مرکز را تعیین کنید"),
  serviceType: z.enum(ServiceTypes, "نوع سرویس را تعیین کنید"),
  serverType: z.enum(ServerTypes, "نوع سرور را تعیین کنید"),
  deploymentType: z.enum(DeploymentTypes, "وضعیت استقرار را تعیین کنید"),
  purchaseStatus: z.enum(PurchaseStatus, "وضعیت پردخت را تعیین کنید"),
  phones: z.array(z.string()).nullable(),
  centerDetailsType: z
    .array(
      z.object({
        label: z.custom<ICenterDetailsTypesLabel>(),
        value: z.enum(CenterDetailsTypes, "جزئیات مرکز را انتخاب کنید"),
      })
    )
    .nullable(),
  purchaseDate: z.custom<DayValue>().nullable(),
  psbCompanyName: z.string().nullable(),
  posDeviceIPAddress: z.string().nullable(),
  terminalNumber: z.string().nullable(),
  smsPrivateLineNumber: z.string().nullable(),
  smsUserName: z.string().nullable(),
  smsPassword: z.string().nullable(),
});

export { AddCustomerSchema };
