import { z } from "zod";

const ModifyContributersSchema = z.object({
  employeeIds: z.array(z.number()).min(1, "حداقل یک کارمند را انتخاب کنید"),
});

export { ModifyContributersSchema };
