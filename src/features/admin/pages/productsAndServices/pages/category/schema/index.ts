import z from "zod";

const AddProductCategorySchema = z.object({
  name: z.string().min(1, "نام دسته بندی الزامی است"),
  code: z.string().min(1, "کد دسته بندی الزامی است"),
  description: z.string().optional(),
});

export { AddProductCategorySchema };
