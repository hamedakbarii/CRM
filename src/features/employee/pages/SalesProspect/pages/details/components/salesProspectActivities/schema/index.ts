import { z } from "zod";

// const DateObjectSchema = z.object({
//   year: z.number(),
//   month: z.number(),
//   day: z.number(),
// });

// const dateField = z.preprocess(
//   (value) => (value === null || value === "" ? undefined : value),
//   DateObjectSchema.optional(),
// );

const AddSalesProspectActivitiesSchema = z.object({
  title: z
    .string()
    .min(1, "عنوان فعالیت الزامی است")
    .max(100, "عنوان فعالیت نمی‌تواند بیش از 100 کاراکتر باشد"),
  activityType: z.any().optional(),
  activityStatus: z.any().optional(),
  priorityLevel: z.any().optional(),
  completionTime: z.string().optional(),
  completionHour: z.string().optional(),
  reminderDate: z.string().optional(),
  reminderHour: z.string().optional(),
  description: z.string().optional(),
  employeeId: z.any().optional(),
  reminderSent: z.boolean().default(true),
});

export { AddSalesProspectActivitiesSchema };
