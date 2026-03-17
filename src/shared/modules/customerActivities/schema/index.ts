import { z } from "zod";
import { ActivityType } from "@/shared/constants/enums/activityType";
import { DayValue } from "@hassanmojab/react-modern-calendar-datepicker";
import { ActivityStatus } from "@/shared/constants/enums/activityStatus";
import { ActivityPriorityLevel } from "@/shared/constants/enums/activityPriorityLevel";
import moment, { Moment } from "moment";

const MAX_CONTENT_LENGTH = 1_000;

const AddCustomerActivitySchema = z.object({
  title: z.string("عنوان را وارد کنید").min(1, "عنوان را وارد کنید"),
  employee: z.object(
    {
      label: z.string("کارمند را انتخاب کنید").min(1, "کارمند را انتخاب کنید"),
      value: z.number("کارمند را انتخاب کنید").min(1, "کارمند را انتخاب کنید"),
    },
    "کارمند را انتخاب کنید"
  ),
  activityType: z.enum(ActivityType, "نوع فعالیت را مشخص کنید"),
  activityStatus: z.enum(ActivityStatus, "نوع تماس را مشخص کنید"),
  priorityLevel: z.enum(ActivityPriorityLevel, "اولویت فعالیت را مشخص کنید"),
  supportContract: z
    .object({
      label: z.string("قرارداد پشتیبانی را انتخاب کنید"),
      value: z.number("قرارداد پشتیبانی را انتخاب کنید"),
    })
    .optional()
    .nullable(),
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
  reminderDate: z.custom<DayValue>().nullable().optional(),
  reminderHour: z.custom<Moment>().nullable().optional(),
  description: z.string().nullable().optional(),
  group: z
    .object({
      label: z.string("گروه را انتخاب کنید"),
      value: z.number("گروه را انتخاب کنید"),
    })
    .optional()
    .nullable(),
});

export { AddCustomerActivitySchema, MAX_CONTENT_LENGTH };
