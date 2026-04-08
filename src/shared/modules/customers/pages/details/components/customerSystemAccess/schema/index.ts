import { z } from "zod";
import { SystemAccessType, SystemAccessPriority } from "../enum/index";

const AddCustomerSystemAccessSchema = z.object({
    id: z.number().optional(),
    customerId: z.number("شناسه مشتری الزامی است"),
    username: z
        .string("نام کاربری را وارد کنید")
        .min(1, "نام کاربری را وارد کنید")
        .max(100, "نام کاربری بسیار طولانی است"),
    password: z
        .string("رمز عبور را وارد کنید")
        .min(1, "رمز عبور را وارد کنید")
        .max(255, "رمز عبور بسیار طولانی است"),
    priority: z.nativeEnum(SystemAccessPriority, {
        error: "اولویت را مشخص کنید",
    }),
    type: z.nativeEnum(SystemAccessType, {
        error: "نوع را مشخص کنید",
    }),
    createdAt: z.string('')
});



export { AddCustomerSystemAccessSchema };