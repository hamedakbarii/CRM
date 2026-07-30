import { z } from "zod";

const DateObjectSchema = z.object({
  year: z.number(),
  month: z.number(),
  day: z.number(),
});

const dateField = z.preprocess(
  (value) => (value === null ? undefined : value),
  DateObjectSchema.optional(),
);

const AddSalesProspectActivitiesSchema = z.object({
  title: z.string().optional(),

  message: z.string().optional(),

  employeeId: z.number().optional(),

  dateOfCompletion: dateField,

  endDate: dateField,

  reminderDate: dateField,

  activityType: z.number().optional(),

  activityStatus: z.number().optional(),

  activityTitle: z.string().optional(),
});

export { AddSalesProspectActivitiesSchema };
