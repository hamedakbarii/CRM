import { z } from "zod";

import { JobPosition } from "@/shared/constants/enums/jobPosition";

const AddEmployeeSchema = z.object({
  user: z.object({
    label: z.string("کاربر را انتخاب کنید").min(1, "کاربر را انتخاب کنید"),
    value: z.number("کاربر را انتخاب کنید").min(1, "کاربر را انتخاب کنید"),
  }),
  jobPosition: z.enum(JobPosition),
});

const EditEmployeeSchema = AddEmployeeSchema.extend({
  phoneNumber: z
    .string("شماره تلفن را وارد کنید")
    .min(1, "شماره تلفن را وارد کنید")
    .max(11, `شماره تلفن باید ${(11).toLocaleString("fa-IR")} رقمی باشد`),
  email: z.email("ایمیل را وارد کنید"),
});

export { AddEmployeeSchema, EditEmployeeSchema };
