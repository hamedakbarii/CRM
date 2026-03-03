import { z } from "zod";
import { ActivityRecurrence } from "@/shared/constants/enums/activityRecurrence";
import { ActivityType } from "@/shared/constants/enums/activityType";
import { DayValue } from "@hassanmojab/react-modern-calendar-datepicker";

const MAX_CONTENT_LENGTH = 1_000;

const AddCustomerActivitySchema = z.object({
  employee: z.object({
    label: z.string("مشتری را انتخاب کنید").min(1, "مشتری را انتخاب کنید"),
    value: z.number("مشتری را انتخاب کنید").min(1, "مشتری را انتخاب کنید"),
  }),
  activityType: z.enum(ActivityType, "نوع فعالیت را مشخص کنید"),
  activityRecurrence: z.enum(ActivityRecurrence, "نوع فعالیت را مشخص کنید"),
  supportContract: z
    .object({
      label: z.string(),
      value: z.number(),
    })
    .nullable(),
  scheduledAt: z.custom<DayValue>(
    (data) => {
      return data;
    },
    {
      error: "تاریخ پایان را انتخاب کنید",
    }
  ),
  description: z
    .string("یادداشت را وارد کنید")
    .min(1, "یادداشت را وارد کنید")
    .max(
      MAX_CONTENT_LENGTH,
      `حداکثر طول یادداشت ${MAX_CONTENT_LENGTH.toLocaleString(
        "fa-IR"
      )} کلمه است`
    ),
});

export { AddCustomerActivitySchema, MAX_CONTENT_LENGTH };
