import { z } from "zod";

const LoginSchema = (showCaptcha: boolean) =>
  z
    .object({
      username: z.string().min(1, "نام کاربری خود را وارد کنید"),
      password: z.string().min(1, "رمز عبور را وارد کنید"),
      captchaCode: z.string(),
      captcha: showCaptcha
        ? z.string().min(1, "عدد در تصویر را وارد کنید")
        : z.string().optional(),
    })
    .superRefine(({ captcha, captchaCode }, ctx) => {
      if (!captcha) return;

      if (captcha !== captchaCode) {
        ctx.addIssue({
          code: "custom",
          path: ["captcha"],
          message: "مقدار وارد شده با عدد تصویر برابر نیست",
        });
      }
    });

export { LoginSchema };
