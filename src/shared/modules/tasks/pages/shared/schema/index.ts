import { Priority } from "@/shared/constants/enums/priority";
import { TaskStatus } from "@/shared/constants/enums/taskStatus";
import { TaskTypes } from "@/shared/constants/enums/taskType";
import { DayValue } from "@hassanmojab/react-modern-calendar-datepicker";
import { z } from "zod";

const MAX_CONTENT_LENGTH = 2_000;

const AddTaskSchema = z.object({
  title: z
    .string("عنوان را وارد کنید")
    .min(1, "عنوان را وارد کنید")
    .max(200, `عنوان حداکثر ${(200).toLocaleString("fa-IR")} کلمه‌ای می‌باشد`),
  taskStatus: z.enum(TaskStatus, "وضعیت تسک رو مشخص کنید"),
  priority: z.enum(Priority),
  taskType: z.enum(TaskTypes, "نوع تسک الزامیست"),
  taskBoard: z.object(
    {
      label: z
        .string("بورد تسک را انتخاب کنید")
        .min(1, "بورد تسک را انتخاب کنید"),
      value: z
        .number("بورد تسک را انتخاب کنید")
        .min(1, "بورد تسک را انتخاب کنید"),
    },
    "بورد تسک را انتخاب کنید",
  ),
  dueDate: z.custom<DayValue>().nullable(),
  description: z.string().nullable(),
  taskLabels: z
    .array(
      z.object({
        label: z.string("بورد تسک را انتخاب کنید"),
        value: z.number("بورد تسک را انتخاب کنید"),
      }),
    )
    .nullable(),
  customers: z
    .array(
      z.object({
        label: z.string("مشتری را انتخاب کنید"),
        value: z.number("مشتری را انتخاب کنید"),
      }),
    )
    .nullable(),
  employee: z.object(
    {
      label: z
        .string("کاربر را انتخاب کنید")
        .min(1, "حداقل یک کاربر انتخاب کنید"),
      value: z
        .number("مشتری را انتخاب کنید")
        .min(1, "حداقل یک کاربر انتخاب کنید"),
    },
    "حداقل یک کاربر انتخاب کنید",
  ),
  files: z
    .array(
      z.object({
        id: z.number().min(1, "شناسه فایل معتبر نیست"),
        file: z.string("فایل الزامی است").min(1, "فایل نمی‌تواند خالی باشد"),
        fileName: z
          .string("نام فایل الزامی است")
          .min(1, "نام فایل را وارد کنید")
          .max(255, "نام فایل حداکثر 255 کاراکتر می‌باشد"),
        fileExtension: z
          .string("پسوند فایل الزامی است")
          .min(1, "پسوند فایل را وارد کنید"),
      }),
    )
    .nullable()
    .optional(),
  isTested: z.boolean(),
  isReviewed: z.boolean(),
  reasonForReferral: z.string().optional(),
  isArchived: z.boolean().optional(),
});

const WriteTaskCommentSchema = z.object({
  content: z.string("متن الزامیست").min(1, "متن الزامیست"),
});

export { AddTaskSchema, WriteTaskCommentSchema, MAX_CONTENT_LENGTH };
