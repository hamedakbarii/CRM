import z from "zod";

const AddSalesOpportunitySchema = z.object({
  title: z.string(),
  salesDate: z
    .object({
      year: z.number(),
      month: z.number(),
      day: z.number(),
    })
    .nullable()
    .optional(),
  salesProbability: z.number().optional(),
  amount: z.number().optional(),
  opportunityAccountId: z.number().optional(),
  salesOpportunityStage: z.number().optional(),
  employeeId: z.number().optional(),
  salesOpportunitySource: z.number().optional(),
  nextStep: z.string().optional(),
});

export { AddSalesOpportunitySchema };
