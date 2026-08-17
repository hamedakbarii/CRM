import z from "zod";

const AddSalesOpportunityActivitySchema = z.object({
  title: z
    .string()
    .min(1, "عنوان فعالیت الزامی است")
    .max(100, "عنوان فعالیت نمی‌تواند بیش از 100 کاراکتر باشد"),
  activityType: z.number().optional(),
  activityStatus: z.number().optional(),
  priorityLevel: z.number().optional(),
  completionTime: z
    .object({
      year: z.number(),
      month: z.number(),
      day: z.number(),
    })
    .optional(),
  completionHour: z.string().optional(),
  reminderDate: z
    .object({
      year: z.number(),
      month: z.number(),
      day: z.number(),
    })
    .optional(),
  reminderHour: z.string().optional(),
  description: z.string().optional(),
  employeeId: z
    .object({
      label: z.string(),
      value: z.number(),
    })
    .nullable()
    .optional(),
  reminderSent: z.boolean().default(true),
});

export { AddSalesOpportunityActivitySchema };
