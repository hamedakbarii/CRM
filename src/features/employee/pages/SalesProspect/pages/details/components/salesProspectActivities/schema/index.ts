import { z } from "zod";

const AddSalesProspectActivitiesSchema = z.object({
  title: z
    .string()
    .min(1, "عنوان فعالیت الزامی است")
    .max(100, "عنوان فعالیت نمی‌تواند بیش از 100 کاراکتر باشد"),
  activityType: z.any().optional(),
  activityStatus: z.any().optional(),
  priorityLevel: z.any().optional(),
  completionTime: z.any().optional(),
  completionHour: z.string().optional(),
  reminderDate: z.any().optional(),
  reminderHour: z.string().optional(),
  description: z.string().optional(),
  employeeId: z.any().optional(),
  reminderSent: z.boolean().default(true),
});

const EditSalesProspectActivitiesSchema = z.object({
  title: z
    .string()
    .min(1, "عنوان فعالیت الزامی است")
    .max(100, "عنوان فعالیت نمی‌تواند بیش از 100 کاراکتر باشد"),
  activityType: z.any().optional(),
  activityStatus: z.any().optional(),
  priorityLevel: z.any().optional(),
  completionTime: z.any().optional(),
  completionHour: z.string().optional(),
  reminderDate: z.any().optional(),
  reminderHour: z.string().optional(),
  description: z.string().optional(),
  employeeId: z.any().optional(),
  reminderSent: z.boolean().default(true),
  done: z.boolean().optional(),
});

export { AddSalesProspectActivitiesSchema, EditSalesProspectActivitiesSchema };
