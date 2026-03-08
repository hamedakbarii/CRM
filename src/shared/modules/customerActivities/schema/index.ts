import { z } from "zod";
import { ActivityType } from "@/shared/constants/enums/activityType";
import { DayValue } from "@hassanmojab/react-modern-calendar-datepicker";
import { ActivityCallStatus } from "@/shared/constants/enums/activityCallStatus";
import { ActivityPriorityLevel } from "@/shared/constants/enums/activityPriorityLevel";
import moment, { Moment } from "moment";

const MAX_CONTENT_LENGTH = 1_000;

const AddCustomerActivitySchema = z.object({
  title: z.string("عنوان را وارد کنید").min(1, "عنوان را وارد کنید"),
  employee: z.object({
    label: z.string("مشتری را انتخاب کنید").min(1, "مشتری را انتخاب کنید"),
    value: z.number("مشتری را انتخاب کنید").min(1, "مشتری را انتخاب کنید"),
  }),
  activityType: z.enum(ActivityType, "نوع فعالیت را مشخص کنید"),
  callStatus: z.enum(ActivityCallStatus, "نوع تماس را مشخص کنید"),
  priorityLevel: z.enum(ActivityPriorityLevel, "اولویت فعالیت را مشخص کنید"),
  supportContract: z
    .object({
      label: z.string(),
      value: z.number(),
    })
    .optional()
    .nullable(),
  scheduledAt: z.custom<DayValue>(
    (data) => {
      return data;
    },
    {
      error: "تاریخ پایان را انتخاب کنید",
    }
  ),
  completionTime: z.custom<DayValue>(
    (data) => {
      return data;
    },
    {
      error: "تاریخ اتمام را انتخاب کنید",
    }
  ),
  completionHour: z
    .custom<Moment>()
    .refine((m) => moment.isMoment(m) && m.isValid(), {
      message: "ساعت اتمام را مشخص کنید",
    }),
  reminderDate: z.custom<DayValue>(
    (data) => {
      return data;
    },
    {
      error: "تاریخ یادآوری را انتخاب کنید",
    }
  ),
  reminderHour: z
    .custom<Moment>()
    .refine((m) => moment.isMoment(m) && m.isValid(), {
      message: "ساعت یادآوری را مشخص کنید",
    }),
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
