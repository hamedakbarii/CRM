import { DayValue } from "@hassanmojab/react-modern-calendar-datepicker";
import { z } from "zod";

const AddSupportContractSchema = z.object({
  contract: z.object({
    label: z.string("قرارداد را انتخاب کنید").min(1, "قرارداد را انتخاب کنید"),
    value: z.number("قرارداد را انتخاب کنید").min(1, "قرارداد را انتخاب کنید"),
  }),
  product: z.object({
    label: z.string("محصول را انتخاب کنید").min(1, "محصول را انتخاب کنید"),
    value: z.number("محصول را انتخاب کنید").min(1, "محصول را انتخاب کنید"),
  }),
  description: z.string("توضیحات الزامیست").nullable(),
  fromDate: z.custom<DayValue>(
    (data) => {
      return data;
    },
    {
      error: "تاریخ شروع را انتخاب کنید",
    }
  ),
  upToDate: z.custom<DayValue>(
    (data) => {
      return data;
    },
    {
      error: "تاریخ پایان را انتخاب کنید",
    }
  ),
});

export { AddSupportContractSchema };
