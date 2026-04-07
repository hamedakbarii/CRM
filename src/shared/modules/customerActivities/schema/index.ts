import { z } from "zod";
import { ActivityType } from "@/shared/constants/enums/activityType";
import { DayValue } from "@hassanmojab/react-modern-calendar-datepicker";
import { ActivityStatus } from "@/shared/constants/enums/activityStatus";
import { ActivityPriorityLevel } from "@/shared/constants/enums/activityPriorityLevel";

const MAX_CONTENT_LENGTH = 1_000;

const AddCustomerActivitySchema = z.object({
  title: z.string("عنوان را وارد کنید").min(1, "عنوان را وارد کنید"),

  employeeOrGroup: z.object(
    {
      label: z.string("کارمند یا گروه را انتخاب کنید").min(1, "کارمند یا گروه را انتخاب کنید"),
      value: z.number("کارمند یا گروه را انتخاب کنید"),
    },
    "کارمند یا گروه را انتخاب کنید"
  ),

  activityType: z.enum(ActivityType, "نوع فعالیت را مشخص کنید"),
  activityStatus: z.enum(ActivityStatus, "وضعیت فعالیت را مشخص کنید"),
  priorityLevel: z.enum(ActivityPriorityLevel, "اولویت فعالیت را مشخص کنید"),
  supportContract: z
    .object({
      label: z.string("قرارداد پشتیبانی را انتخاب کنید"),
      value: z.number("قرارداد پشتیبانی را انتخاب کنید"),
    })
    .optional()
    .nullable(),
  customer: z.object({
    label: z.string(),
    value: z.number()
  }).optional().nullable(),
  completionTime: z.custom<DayValue>(
    (data) => {
      return data;
    },
    {
      error: "تاریخ اتمام را انتخاب کنید",
    }
  ),
  completionHour: z
    .string({ message: "ساعت اتمام را مشخص کنید" })
    .refine((val) => /^([0-1]?[0-9]|2[0-3]):[0-5][0-9]$/.test(val), {
      message: "فرمت ساعت نامعتبر است (مثال: 14:30)",
    }),
  reminderDate: z.custom<DayValue>().nullable().optional(),
  reminderHour: z.string().optional(),
  description: z.string().nullable().optional(),

});

export { AddCustomerActivitySchema, MAX_CONTENT_LENGTH };