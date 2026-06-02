import { AddCustomerSchema } from "../../shared/schema";
import { z } from "zod";

const EditCustomerFormSchema = AddCustomerSchema.omit({
  password: true,
}).extend({
  password: z.string().nullable().optional(),
});

export { EditCustomerFormSchema };
