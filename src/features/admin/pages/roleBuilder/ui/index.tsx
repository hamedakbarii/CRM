import { useEffect, useMemo, useState } from "react";
import { useForm, Controller } from "react-hook-form";
import { FormControlLabel, Switch, TextField, Typography } from "@mui/material";
import toast from "react-hot-toast";

import { ButtonUI } from "@/shared/ui/buttonUI";
import {
  AutocompleteUI,
  IAutoCompleteUIOptions,
} from "@/shared/ui/autoCompleteUI";
import { getParsizTebProducts } from "@/shared/services";
import { IParsizTebProduct } from "@/shared/services/models/parsizTebProducts";

import {
  getRoleBuilderSetting,
  setRoleBuilderSetting,
  // updateRoleBuilderSetting,
} from "../services";
import { IRoleBuilderSettings } from "../services/models";

type FieldType = "boolean" | "number";

interface IFieldConfig {
  name: keyof IRoleBuilderSettings;
  label: string;
  type: FieldType;
}

interface ISectionConfig {
  title: string;
  fields: IFieldConfig[];
}

const DEFAULT_VALUES: IRoleBuilderSettings = {
  patientHasNotVisitedFor6Months: false,
  patientHasNotVisitedFor12Months: false,
  returningPatientWithNoRecentVisits: false,
  decreaseInVisitFrequency: false,
  isVip: false,
  numberOfDaysForNotReturnSecondVisit: 0,
  notReturnForSecondVisit: false,
  notReturnAfterTheFirstService: false,
  periodicVisitDue: false,
  annualCheckupDue: false,
  sixMonthServiceDue: false,
  threeMonthServiceDue: false,
  periodicDoctorVisitDue: false,
  followUpDateReached: false,
  overdueFollowUp: false,
  incompleteService: false,
  incompletePackage: false,
  internalReferralNotDone: false,
  prescribedLabNotDone: false,
  imagingNotDone: false,
  recommendedNextVisitOverdue: false,
  noShow: false,
  appointmentCancelled: false,
  multipleNoShows: false,
  repeatedCancellations: false,
  appointmentWithoutReception: false,
  noNextAppointment: booleanToDefault(false),
  complementaryServiceOpportunity: false,
  serviceUpgradeOpportunity: false,
  incompletePackageSales: false,
  crossSpecialtyServiceOpportunity: false,
  inquiryWithoutReception: false,
  proformaWithoutInvoice: false,
  quotedServiceNotPurchased: false,
  highServiceUsage: false,
  serviceCountThreshold: 0,
  patientDebt: false,
  expiredProforma: false,
  partialPayment: false,
  highValuePatient: false,
  purchaseAmountThreshold: 0,
  purchaseValueDecline: false,
  spendingDropPercent: 0,
  lowSatisfaction: false,
  complaintRegistered: false,
  lowDoctorSatisfaction: false,
  lowReceptionSatisfaction: false,
  highSatisfaction: false,
  campaignSegmentMatch: false,
};

function booleanToDefault(value: boolean) {
  return value;
}

const SECTIONS: ISectionConfig[] = [
  {
    title: "بازدید و بازگشت بیمار",
    fields: [
      {
        name: "patientHasNotVisitedFor6Months",
        label: "بیمار ۶ ماه مراجعه نکرده",
        type: "boolean",
      },
      {
        name: "patientHasNotVisitedFor12Months",
        label: "بیمار ۱۲ ماه مراجعه نکرده",
        type: "boolean",
      },
      {
        name: "returningPatientWithNoRecentVisits",
        label: "بیمار بازگشتی بدون مراجعه اخیر",
        type: "boolean",
      },
      {
        name: "decreaseInVisitFrequency",
        label: "کاهش دفعات مراجعه",
        type: "boolean",
      },
      { name: "isVip", label: "بیمار VIP", type: "boolean" },
      {
        name: "notReturnForSecondVisit",
        label: "عدم بازگشت برای ویزیت دوم",
        type: "boolean",
      },
      {
        name: "numberOfDaysForNotReturnSecondVisit",
        label: "تعداد روز عدم بازگشت ویزیت دوم",
        type: "number",
      },
      {
        name: "notReturnAfterTheFirstService",
        label: "عدم بازگشت بعد از اولین خدمت",
        type: "boolean",
      },
    ],
  },
  {
    title: "خدمت و پیگیری",
    fields: [
      {
        name: "periodicVisitDue",
        label: "موعد ویزیت دوره‌ای",
        type: "boolean",
      },
      { name: "annualCheckupDue", label: "موعد چکاپ سالانه", type: "boolean" },
      {
        name: "sixMonthServiceDue",
        label: "موعد سرویس ۶ ماهه",
        type: "boolean",
      },
      {
        name: "threeMonthServiceDue",
        label: "موعد سرویس ۳ ماهه",
        type: "boolean",
      },
      {
        name: "periodicDoctorVisitDue",
        label: "موعد ویزیت دوره‌ای پزشک",
        type: "boolean",
      },
      {
        name: "followUpDateReached",
        label: "رسیدن تاریخ پیگیری",
        type: "boolean",
      },
      { name: "overdueFollowUp", label: "پیگیری معوق", type: "boolean" },
      { name: "incompleteService", label: "خدمت ناتمام", type: "boolean" },
      { name: "incompletePackage", label: "پکیج ناتمام", type: "boolean" },
      {
        name: "internalReferralNotDone",
        label: "ارجاع داخلی انجام نشده",
        type: "boolean",
      },
      {
        name: "prescribedLabNotDone",
        label: "آزمایش تجویزی انجام نشده",
        type: "boolean",
      },
      {
        name: "imagingNotDone",
        label: "تصویربرداری انجام نشده",
        type: "boolean",
      },
      {
        name: "recommendedNextVisitOverdue",
        label: "ویزیت بعدی پیشنهادی معوق",
        type: "boolean",
      },
    ],
  },
  {
    title: "نوبت و پذیرش",
    fields: [
      { name: "noShow", label: "عدم حضور (No Show)", type: "boolean" },
      { name: "appointmentCancelled", label: "لغو نوبت", type: "boolean" },
      { name: "multipleNoShows", label: "چند بار عدم حضور", type: "boolean" },
      { name: "repeatedCancellations", label: "لغوهای مکرر", type: "boolean" },
      {
        name: "appointmentWithoutReception",
        label: "نوبت بدون پذیرش",
        type: "boolean",
      },
      { name: "noNextAppointment", label: "بدون نوبت بعدی", type: "boolean" },
    ],
  },
  {
    title: "فروش و فرصت",
    fields: [
      {
        name: "complementaryServiceOpportunity",
        label: "فرصت خدمت تکمیلی",
        type: "boolean",
      },
      {
        name: "serviceUpgradeOpportunity",
        label: "فرصت ارتقای خدمت",
        type: "boolean",
      },
      {
        name: "incompletePackageSales",
        label: "فروش پکیج ناتمام",
        type: "boolean",
      },
      {
        name: "crossSpecialtyServiceOpportunity",
        label: "فرصت خدمت بین تخصصی",
        type: "boolean",
      },
      {
        name: "inquiryWithoutReception",
        label: "استعلام بدون پذیرش",
        type: "boolean",
      },
      {
        name: "proformaWithoutInvoice",
        label: "پیش‌فاکتور بدون فاکتور",
        type: "boolean",
      },
      {
        name: "quotedServiceNotPurchased",
        label: "خدمت قیمت‌گذاری‌شده خریداری نشده",
        type: "boolean",
      },
      { name: "highServiceUsage", label: "مصرف بالای خدمت", type: "boolean" },
      {
        name: "serviceCountThreshold",
        label: "آستانه تعداد خدمت",
        type: "number",
      },
    ],
  },
  {
    title: "مالی و ارزش",
    fields: [
      { name: "patientDebt", label: "بدهی بیمار", type: "boolean" },
      { name: "expiredProforma", label: "پیش‌فاکتور منقضی", type: "boolean" },
      { name: "partialPayment", label: "پرداخت ناقص", type: "boolean" },
      {
        name: "highValuePatient",
        label: "بیمار با ارزش بالا",
        type: "boolean",
      },
      {
        name: "purchaseAmountThreshold",
        label: "آستانه مبلغ خرید",
        type: "number",
      },
      {
        name: "purchaseValueDecline",
        label: "کاهش ارزش خرید",
        type: "boolean",
      },
      { name: "spendingDropPercent", label: "درصد کاهش هزینه", type: "number" },
    ],
  },
  {
    title: "رضایت و کمپین",
    fields: [
      { name: "lowSatisfaction", label: "رضایت پایین", type: "boolean" },
      { name: "complaintRegistered", label: "ثبت شکایت", type: "boolean" },
      {
        name: "lowDoctorSatisfaction",
        label: "رضایت پایین از پزشک",
        type: "boolean",
      },
      {
        name: "lowReceptionSatisfaction",
        label: "رضایت پایین از پذیرش",
        type: "boolean",
      },
      { name: "highSatisfaction", label: "رضایت بالا", type: "boolean" },
      {
        name: "campaignSegmentMatch",
        label: "انطباق با سگمنت کمپین",
        type: "boolean",
      },
    ],
  },
];

export default function RoleBuilder() {
  const [isLoading, setIsLoading] = useState(false);
  const [isLoadingProducts, setIsLoadingProducts] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [hasExisting, setHasExisting] = useState(false);
  const [products, setProducts] = useState<IParsizTebProduct[]>([]);
  const [parsizProductId, setParsizProductId] = useState<number | null>(null);

  const { control, handleSubmit, reset } = useForm<IRoleBuilderSettings>({
    defaultValues: DEFAULT_VALUES,
  });

  useEffect(() => {
    let cancelled = false;
    const loadProducts = async () => {
      setIsLoadingProducts(true);
      try {
        const res = await getParsizTebProducts();
        const list = Array.isArray(res?.data) ? res.data : [];
        if (!cancelled) {
          setProducts(list);
          setParsizProductId((current) => current ?? list[0]?.id ?? null);
        }
      } catch (err) {
        console.error("ROLE_BUILDER_PRODUCTS_ERROR", err);
        if (!cancelled) toast.error("خطا در دریافت لیست مراکز پارسیز.");
      } finally {
        if (!cancelled) setIsLoadingProducts(false);
      }
    };
    void loadProducts();
    return () => {
      cancelled = true;
    };
  }, []);

  useEffect(() => {
    if (!parsizProductId) return;
    let cancelled = false;
    const loadSettings = async () => {
      setIsLoading(true);
      try {
        const res = await getRoleBuilderSetting(parsizProductId);
        const data = res?.data ?? res?.value ?? res;
        if (!cancelled && data && typeof data === "object") {
          reset({ ...DEFAULT_VALUES, ...data });
          setHasExisting(true);
        }
      } catch (err) {
        console.error("ROLE_BUILDER_GET_ERROR", err);
      } finally {
        if (!cancelled) setIsLoading(false);
      }
    };
    void loadSettings();
    return () => {
      cancelled = true;
    };
  }, [parsizProductId, reset]);

  const handleProductChange = (productId: number | null) => {
    setParsizProductId(productId);
    setHasExisting(false);
    reset(DEFAULT_VALUES);
  };

  const onSubmit = handleSubmit(async (values) => {
    if (!parsizProductId) {
      toast.error("لطفاً مرکز مورد نظر را انتخاب کنید.");
      return;
    }
    setIsSaving(true);
    try {
      const payload = { ...DEFAULT_VALUES, ...values };
      if (hasExisting) {
        await setRoleBuilderSetting(parsizProductId, payload);
      } else {
        await setRoleBuilderSetting(parsizProductId, payload);
        setHasExisting(true);
      }
      toast.success("تنظیمات Role Builder با موفقیت ذخیره شد.");
    } catch (err) {
      console.error("ROLE_BUILDER_SAVE_ERROR", err);
      toast.error("خطا در ذخیره تنظیمات Role Builder.");
    } finally {
      setIsSaving(false);
    }
  });

  const productOptions = useMemo<IAutoCompleteUIOptions<string, number>[]>(
    () =>
      products.map((product) => ({
        label: [product.centerName, product.centerType, product.serviceType]
          .filter(Boolean)
          .join(" - "),
        value: product.id,
      })),
    [products],
  );
  const selectedProduct =
    productOptions.find((option) => option.value === parsizProductId) ?? null;
  const missingProductId = !parsizProductId;

  return (
    <div className="p-4 md:p-6 space-y-6 overflow-auto">
      <div className="flex items-center justify-between gap-4 flex-wrap">
        <div>
          <Typography variant="h6" className="!font-bold !text-gray-800">
            تنظیمات Role Builder
          </Typography>
          <Typography variant="body2" className="!text-gray-500 !mt-1">
            شرایط شناسایی سرنخ هوشمند را تنظیم کنید.
          </Typography>
        </div>
      </div>

      <div className="max-w-md">
        <AutocompleteUI
          label="مرکز پارسیزطب"
          loading={isLoadingProducts}
          disabled={isLoadingProducts || isSaving}
          selectOption={productOptions}
          value={selectedProduct}
          onChange={(option) => handleProductChange(option?.value ?? null)}
          noOptionsText="مرکزی یافت نشد"
        />
        {missingProductId && !isLoadingProducts && (
          <div className="mt-2 rounded-lg border border-amber-300 bg-amber-50 text-amber-800 px-3 py-2 text-sm">
            مرکزی برای تنظیمات یافت نشد.
          </div>
        )}
      </div>

      {isLoading ? (
        <div className="text-sm text-gray-500">در حال دریافت تنظیمات...</div>
      ) : (
        <div className="space-y-6">
          {SECTIONS.map((section) => (
            <div
              key={section.title}
              className="rounded-xl border border-gray-200 bg-white p-4"
            >
              <Typography
                variant="subtitle1"
                className="!font-semibold !mb-3 !text-gray-800"
              >
                {section.title}
              </Typography>
              <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-3">
                {section.fields.map((field) => (
                  <Controller
                    key={field.name}
                    control={control}
                    name={field.name}
                    render={({ field: rhf }) =>
                      field.type === "boolean" ? (
                        <FormControlLabel
                          className="!m-0 !items-center rounded-lg border border-gray-100 px-2 py-1 hover:bg-gray-50"
                          control={
                            <Switch
                              checked={Boolean(rhf.value)}
                              onChange={(_, checked) => rhf.onChange(checked)}
                              size="small"
                            />
                          }
                          label={
                            <span className="text-sm text-gray-700">
                              {field.label}
                            </span>
                          }
                        />
                      ) : (
                        <TextField
                          type="number"
                          size="small"
                          label={field.label}
                          value={rhf.value ?? 0}
                          onChange={(e) =>
                            rhf.onChange(
                              e.target.value === ""
                                ? 0
                                : Number(e.target.value),
                            )
                          }
                          fullWidth
                        />
                      )
                    }
                  />
                ))}
              </div>
            </div>
          ))}
        </div>
      )}

      <div className="w-full flex justify-center items-center">
        <ButtonUI
          onClick={onSubmit}
          disabled={isSaving || isLoading || missingProductId}
          className="!min-w-[120px] bg-gray-700!"
        >
          {isSaving ? "در حال ذخیره..." : "ذخیره تنظیمات"}
        </ButtonUI>
      </div>
    </div>
  );
}
