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
  // ISoftwareStatusLabel,
  SoftwareStatus,
} from "@/shared/constants/enums/softwareStatus";
import { z } from "zod";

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
  // softwareStatus: z
  //   .array(
  //     z.object({
  //       label: z.custom<ISoftwareStatusLabel>(),
  //       value: z.enum(SoftwareStatus, "وضعیت نرم افزار را تعیین کنید"),
  //     }),
  //   )
  //   .min(1, "وضعیت نرم افزار را تعیین کنید"),
  softwareStatus: z.array(
    z.enum(SoftwareStatus, "وضعیت نرم افزار را تعیین کنید"),
  ),
  managementFollowUp: z.boolean(),
});
