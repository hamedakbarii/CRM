import { z } from "zod";

const MAX_TITLE_LENGTH = 200;
const MAX_COLOR_LENGTH = 50;

const AddTaskBoardSchema = z.object({
  name: z
    .string("عنوان الزامیست")
    .min(1, "عنوان الزامیست")
    .max(
      MAX_TITLE_LENGTH,
      `حداکثر طول عنوان ${MAX_TITLE_LENGTH.toLocaleString("fa-IR")} کلمه است`
    ),
  color: z
    .string("رنگ الزامیست")
    .min(1, "رنگ الزامیست")
    .max(
      MAX_COLOR_LENGTH,
      `حداکثر طول رنگ ${MAX_COLOR_LENGTH.toLocaleString("fa-IR")} کلمه است`
    ),
});

export { AddTaskBoardSchema };
