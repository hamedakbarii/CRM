import z from "zod";

const AddProductOrServiceSchema = z.object({
  name: z.string().min(1, { message: "نام محصول یا خدمت الزامی است" }),
  description: z
    .string()
    .min(1, { message: "توضیحات محصول یا خدمت الزامی است" }),
  code: z.string().min(1, { message: "کد محصول یا خدمت الزامی است" }),
  categoryId: z.string().min(1, { message: "کد دسته بندی الزامی است" }),
  type: z.string().min(1, { message: "نوع محصول یا خدمت الزامی است" }),
});

export { AddProductOrServiceSchema };
