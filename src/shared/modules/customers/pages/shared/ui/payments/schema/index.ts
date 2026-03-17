import { z } from "zod";

import { PaymentMethods } from "@/shared/constants/enums/paymentMethods";

const AddPaymentSchema = z.object({
  psbName: z.string().nullable().optional(),
  description: z.string().nullable().optional(),
  posDeviceIPAddress: z.string().nullable().optional(),
  terminalNumber: z.string().nullable().optional(),
  paymentMethod: z.enum(PaymentMethods, "درگاه پرداخت را انتخاب کنید"),
});

export { AddPaymentSchema };
