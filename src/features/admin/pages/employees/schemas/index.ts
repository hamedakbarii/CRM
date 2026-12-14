import { z } from "zod";

import {
  IJobPositionLabels,
  JobPosition,
} from "@/shared/constants/enums/jobPosition";

const AddEmployeeSchema = z.object({
  name: z.string("نام الزامیست").min(1, "نام الزامیست"),
  userName: z.string().nullable().optional(),
  email: z.email().nullable().optional(),
  password: z
    .string("رمز عبور الزامیست")
    .min(8, `حداکثر طول رمز عبور ${(8).toLocaleString("fa-IR")} کلمه است`)
    .max(20, `حداکثر طول رمز عبور ${(20).toLocaleString("fa-IR")} کلمه است`),
  phoneNumber: z.string().nullable().optional(),
  file: z
    .object({
      name: z.string(),
      type: z.string(),
      base64: z.string(),
      path: z.string(),
    })
    .or(z.string())
    .nullable(),
  jobPosition: z
    .array(
      z.object({
        label: z.custom<IJobPositionLabels>(),
        value: z.enum(JobPosition, "انتخاب نقش الزامیست"),
      }),
    )
    .min(1, "حداقل انتخاب یک نقش الزامیست"),
  roles: z.array(z.number()).nullable().optional(),
  permission: z.array(z.number()).nullable().optional(),
});

const EditEmployeeSchema = z.object({
  name: z.string("نام را وارد کنید"),
  phoneNumber: z
    .string("شماره تلفن را وارد کنید")
    .min(1, "شماره تلفن را وارد کنید")
    .max(11, `شماره تلفن باید ${(11).toLocaleString("fa-IR")} رقمی باشد`),
  email: z.email("ایمیل را وارد کنید"),
  jobPosition: z
    .array(
      z.object({
        label: z.custom<IJobPositionLabels>(),
        value: z.enum(JobPosition, "انتخاب نقش الزامیست"),
      }),
    )
    .min(1, "حداقل انتخاب یک نقش الزامیست"),
});

export { AddEmployeeSchema, EditEmployeeSchema };
