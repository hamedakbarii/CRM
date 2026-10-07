import { z } from "zod";

const numberField = z.preprocess((value) => {
  if (typeof value === "string") {
    const trimmed = value.trim();
    return trimmed === "" ? undefined : Number(trimmed);
  }

  return value;
}, z.number().int().optional());

const AddSalesProspectSchema = z.object({
  title: z.string("عنوان را وارد کنید").optional(),
  targetFullName: z.string("نام کامل هدف را وارد کنید").optional(),
  targetCompany: z.string("نام شرکت هدف را وارد کنید").optional(),
  cellPhoneNumber: z.string("شماره تلفن را وارد کنید").optional(),
  telephoneNumber: z.string("تلفن ثابت را وارد کنید").optional(),
  emailAddress: z.preprocess(
    (value) => (value === "" ? undefined : value),
    z.string().email("ایمیل معتبر وارد کنید").optional(),
  ),
  address: z.string("آدرس را وارد کنید").optional(),
  positionInOrganization: z.number().optional(),
  webAddress: z.string("آدرس وب را وارد کنید").optional(),
  iranCityId: z.number("شناسه شهر را وارد کنید").optional(),
  province: z.number("شناسه استان را وارد کنید").optional(),
  productId: numberField,
  source: numberField,
  salesProspectsStatus: numberField,
  employeeId: numberField,
  numberOfPersonnel: numberField,
  rank: numberField,
  hasAnySoftwareYet: z.boolean().optional(),
  currentSoftwareName: z.string("نام نرم‌افزار جاری را وارد کنید").optional(),
  marketerName: z.string("نام بازاریاب را وارد کنید").optional(),
  personPrefix: numberField,
  salesProspectCreateReason: numberField,
});

const AddSalesProspectNoteSchema = z.object({
  message: z.string("پیام را وارد کنید").optional(),
  employeeId: z.number("شناسه کارمند را وارد کنید").optional(),
  howCanSee: z.string("چگونه می‌توانید ببینید").optional(),
});

export { AddSalesProspectSchema, AddSalesProspectNoteSchema };
