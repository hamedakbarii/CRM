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
    "بورد تسک را انتخاب کنید"
  ),
  dueDate: z.custom<DayValue>().nullable(),
  description: z.string().nullable(),
  taskLabels: z
    .array(
      z.object({
        label: z.string("بورد تسک را انتخاب کنید"),
        value: z.number("بورد تسک را انتخاب کنید"),
      })
    )
    .min(1, "حداقل یک برچسب انتخاب کنید"),
  customers: z
    .array(
      z.object({
        label: z.string("مشتری را انتخاب کنید"),
        value: z.number("مشتری را انتخاب کنید"),
      })
    )
    .nullable(),
  employee: z.object(
    {
      label: z
        .string("مشتری را انتخاب کنید")
        .min(1, "حداقل یک مشتری انتخاب کنید"),
      value: z
        .number("مشتری را انتخاب کنید")
        .min(1, "حداقل یک مشتری انتخاب کنید"),
    },
    "حداقل یک مشتری انتخاب کنید"
  ),
  files: z
    .array(
      z.object({
        id: z.number(),
        file: z.string(),
        fileName: z.string(),
        fileExtension: z.string(),
      })
    )
    .nullable(),
  isTested: z.boolean(),
  isReviewed: z.boolean(),
});

const WriteTaskCommentSchema = z.object({
  content: z.string("متن الزامیست").min(1, "متن الزامیست"),
});

export { AddTaskSchema, WriteTaskCommentSchema, MAX_CONTENT_LENGTH };
