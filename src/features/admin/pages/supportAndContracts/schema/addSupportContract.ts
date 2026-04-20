// shared/modules/supportContracts/schema.ts
import { z } from "zod";

export const AddSupportContractSchema = z.object({
  fromDate: z.object({
    year: z.number(),
    month: z.number(),
    day: z.number(),
  }).nullable(),
  upToDate: z.object({
    year: z.number(),
    month: z.number(),
    day: z.number(),
  }).nullable(),
  contract: z.object({
    label: z.string(),
    value: z.number(),
  }).nullable(),
  product: z.object({
    label: z.string(),
    value: z.number(),
  }).nullable(),
  customer: z.object({
    label: z.string(),
    value: z.number(),
  }).nullable().optional(),
  description: z.string().nullable().optional(),
});