import { useCallback, useEffect, useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import toast from "react-hot-toast";

import { TextFieldUI } from "@/shared/ui/textFieldUI";
import { FormField } from "@/shared/ui/formField";

import { addSetting, getSettings, updateSetting } from "../services";
import { IAddSetting } from "../services/models";

// ------------------------------------------
// Helpers
// ------------------------------------------

const DEFAULT_VALUES = {
  openingTime: "09:00:00",
  closingTime: "17:00:00",
  durationActivity: "00:30:00",
  fileSize: 20,
};

const timeRegex = /^([01]?\d|2[0-3]):[0-5]\d:[0-5]\d$/;

const toServerTime = (time: string): string => {
  const [hours, minutes, seconds] = time.split(":").map(Number);

  return new Date(Date.UTC(1970, 0, 1, hours, minutes, seconds)).toISOString();
};

const toFormTime = (time: string): string => {
  if (!time) return "09:00:00";

  if (time.includes("T")) {
    const date = new Date(time);

    if (Number.isNaN(date.getTime())) {
      return "09:00:00";
    }

    return [
      String(date.getUTCHours()).padStart(2, "0"),
      String(date.getUTCMinutes()).padStart(2, "0"),
      String(date.getUTCSeconds()).padStart(2, "0"),
    ].join(":");
  }

  return time.slice(0, 8);
};

const timeToSeconds = (time: string): number => {
  const [hours, minutes, seconds] = time.split(":").map(Number);

  return hours * 3600 + minutes * 60 + seconds;
};

// ------------------------------------------
// Validation
// ------------------------------------------

const workingHoursSchema = z
  .object({
    openingTime: z
      .string()
      .min(1, "ساعت شروع کار الزامی است")
      .regex(timeRegex, "فرمت ساعت باید HH:mm:ss باشد"),

    closingTime: z
      .string()
      .min(1, "ساعت پایان کار الزامی است")
      .regex(timeRegex, "فرمت ساعت باید HH:mm:ss باشد"),

    durationActivity: z
      .string()
      .min(1, "فاصله زمانی الزامی است")
      .regex(timeRegex, "فرمت فاصله زمانی باید HH:mm:ss باشد"),

    fileSize: z
      .number({ message: "حجم فایل باید عدد باشد" })
      .min(1, "حداقل حجم باید ۱ مگابایت باشد")
      .max(102400, "حداکثر حجم مجاز ۱۰۰ گیگابایت است"),
  })
  .superRefine((data, ctx) => {
    if (timeRegex.test(data.openingTime) && timeRegex.test(data.closingTime)) {
      if (timeToSeconds(data.closingTime) <= timeToSeconds(data.openingTime)) {
        ctx.addIssue({
          code: "custom",
          message: "ساعت پایان باید بعد از ساعت شروع باشد",
          path: ["closingTime"],
        });
      }
    }

    if (
      timeRegex.test(data.durationActivity) &&
      timeToSeconds(data.durationActivity) === 0
    ) {
      ctx.addIssue({
        code: "custom",
        message: "فاصله زمانی باید بیشتر از صفر باشد",
        path: ["durationActivity"],
      });
    }
  });

type IWorkingHoursForm = z.infer<typeof workingHoursSchema>;

// ------------------------------------------
// Component
// ------------------------------------------

export default function WorkingHours() {
  const [isLoading, setIsLoading] = useState(true);
  const [settingId, setSettingId] = useState<number | null>(null);
  const [isEditing, setIsEditing] = useState(false);

  const [initialValues, setInitialValues] =
    useState<IWorkingHoursForm>(DEFAULT_VALUES);

  const {
    control,
    handleSubmit,
    reset,
    watch,
    setValue,
    formState: { errors, isSubmitting, isDirty },
  } = useForm<IWorkingHoursForm>({
    resolver: zodResolver(workingHoursSchema),
    defaultValues: DEFAULT_VALUES,
  });

  const fileSize = watch("fileSize");

  // ----------------------------------------
  // Load settings
  // ----------------------------------------

  const loadSettings = useCallback(async () => {
    setIsLoading(true);

    try {
      const response = await getSettings();

      const rawData = response?.data;

      const setting = Array.isArray(rawData) ? rawData[0] : rawData;

      if (setting && typeof setting === "object") {
        const values: IWorkingHoursForm = {
          openingTime: toFormTime(setting.openingTime),
          closingTime: toFormTime(setting.closingTime),
          durationActivity: toFormTime(setting.durationActivity),
          fileSize: Number(setting.fileSize ?? 20),
        };

        setSettingId(setting.id ?? null);
        setIsEditing(true);
        setInitialValues(values);
        reset(values);
      } else {
        setSettingId(null);
        setIsEditing(false);
        setInitialValues(DEFAULT_VALUES);
        reset(DEFAULT_VALUES);
      }
    } catch (error) {
      console.error("Load settings error:", error);
      toast.error("خطا در دریافت تنظیمات");
    } finally {
      setIsLoading(false);
    }
  }, [reset]);

  useEffect(() => {
    loadSettings();
  }, [loadSettings]);

  // ----------------------------------------
  // Submit
  // ----------------------------------------

  const onSubmit = async (values: IWorkingHoursForm) => {
    try {
      const params: IAddSetting = {
        openingTime: toServerTime(values.openingTime),
        closingTime: toServerTime(values.closingTime),
        durationActivity: values.durationActivity,
        fileSize: values.fileSize,
      };

      const response =
        isEditing && settingId !== null
          ? await updateSetting(settingId, params)
          : await addSetting(params);

      const savedData = response?.data;

      if (savedData?.id != null) {
        setSettingId(savedData.id);
      }

      setIsEditing(true);

      const savedValues: IWorkingHoursForm = {
        openingTime: savedData?.openingTime
          ? toFormTime(savedData.openingTime)
          : values.openingTime,

        closingTime: savedData?.closingTime
          ? toFormTime(savedData.closingTime)
          : values.closingTime,

        durationActivity:
          savedData?.durationActivity ?? values.durationActivity,

        fileSize: Number(savedData?.fileSize ?? values.fileSize),
      };

      setInitialValues(savedValues);
      reset(savedValues);

      // toast.success(
      //   isEditing ? "تنظیمات با موفقیت ویرایش شد" : "تنظیمات با موفقیت ثبت شد",
      // );
    } catch (error) {
      console.error("Save settings error:", error);
      toast.error("خطا در ذخیره تنظیمات");
    }
  };

  // ----------------------------------------
  // Cancel
  // ----------------------------------------

  const handleCancel = () => {
    reset(initialValues);
    toast("تغییرات لغو شدند");
  };

  // ----------------------------------------
  // UI
  // ----------------------------------------

  return (
    <div className="w-full min-h-full bg-slate-50 p-4 md:p-6 lg:p-8 rounded-2xl">
      {/* Header */}

      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-8">
        <div>
          <h1 className="text-xl md:text-2xl font-bold text-slate-800">
            تنظیمات سیستم
          </h1>

          <p className="text-sm text-slate-500 mt-2">
            مدیریت ساعت کاری و محدودیت‌های آپلود فایل
          </p>
        </div>

        <div
          className={`inline-flex items-center gap-2 px-3 py-2 rounded-xl text-sm w-fit ${
            isEditing
              ? "bg-emerald-50 text-emerald-700"
              : "bg-blue-50 text-blue-700"
          }`}
        >
          <span
            className={`w-2 h-2 rounded-full ${
              isEditing ? "bg-emerald-500" : "bg-blue-500"
            }`}
          />

          {isEditing ? "تنظیمات ثبت شده" : "تنظیمات جدید"}
        </div>
      </div>

      {isLoading ? (
        <div className="flex flex-col items-center justify-center py-24 gap-4">
          <div className="w-10 h-10 border-4 border-blue-500 border-t-transparent rounded-full animate-spin" />
          <p className="text-sm text-slate-500">در حال دریافت تنظیمات...</p>
        </div>
      ) : (
        <form onSubmit={handleSubmit(onSubmit)}>
          <div className="grid grid-cols-1 xl:grid-cols-2 gap-6">
            {/* Working Hours Card */}

            <section className="bg-white border border-slate-200 rounded-2xl overflow-hidden shadow-sm">
              <div className="flex items-center gap-3 p-5 border-b border-slate-100">
                <div className="w-11 h-11 flex items-center justify-center rounded-xl bg-blue-50 text-blue-600">
                  <svg
                    width="23"
                    height="23"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="1.8"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  >
                    <circle cx="12" cy="12" r="10" />
                    <path d="M12 6v6l4 2" />
                  </svg>
                </div>

                <div>
                  <h2 className="font-bold text-slate-800">
                    تنظیمات ساعت کاری
                  </h2>
                  <p className="text-xs text-slate-500 mt-1">
                    زمان‌بندی فعالیت سیستم
                  </p>
                </div>
              </div>

              <div className="p-5 space-y-5">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <FormField
                    control={control}
                    name="openingTime"
                    errors={errors}
                    renderField={(field) => (
                      <TextFieldUI
                        {...field}
                        label="ساعت شروع کار"
                        placeholder="09:00:00"
                        disabled={isSubmitting}
                        fullWidth
                      />
                    )}
                  />

                  <FormField
                    control={control}
                    name="closingTime"
                    errors={errors}
                    renderField={(field) => (
                      <TextFieldUI
                        {...field}
                        label="ساعت پایان کار"
                        placeholder="17:00:00"
                        disabled={isSubmitting}
                        fullWidth
                      />
                    )}
                  />
                </div>

                <div className="rounded-xl bg-blue-50/70 border border-blue-100 p-4">
                  <FormField
                    control={control}
                    name="durationActivity"
                    errors={errors}
                    renderField={(field) => (
                      <TextFieldUI
                        {...field}
                        label="فاصله زمانی فعالیت"
                        placeholder="00:30:00"
                        disabled={isSubmitting}
                        fullWidth
                      />
                    )}
                  />

                  <p className="text-xs text-slate-500 mt-3">
                    فاصله زمانی بین هر فعالیت را مشخص کنید. فرمت ورودی ساعت
                    HH:mm:ss است.
                  </p>
                </div>

                <div className="flex items-center gap-2 text-xs text-slate-500">
                  <svg
                    width="16"
                    height="16"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="1.8"
                  >
                    <circle cx="12" cy="12" r="10" />
                    <path d="m8 12 3 3 5-6" />
                  </svg>
                  ساعت‌ها بر اساس زمان UTC ذخیره می‌شوند.
                </div>
              </div>
            </section>

            {/* Upload Settings Card */}

            <section className="bg-white border border-slate-200 rounded-2xl overflow-hidden shadow-sm">
              <div className="flex items-center gap-3 p-5 border-b border-slate-100">
                <div className="w-11 h-11 flex items-center justify-center rounded-xl bg-emerald-50 text-emerald-600">
                  <svg
                    width="23"
                    height="23"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="1.8"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  >
                    <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" />
                    <path d="m17 8-5-5-5 5" />
                    <path d="M12 3v12" />
                  </svg>
                </div>

                <div>
                  <h2 className="font-bold text-slate-800">
                    محدودیت آپلود فایل
                  </h2>
                  <p className="text-xs text-slate-500 mt-1">
                    مدیریت حجم فایل‌های ارسالی
                  </p>
                </div>
              </div>

              <div className="p-5 space-y-5">
                <FormField
                  control={control}
                  name="fileSize"
                  errors={errors}
                  renderField={() => (
                    <TextFieldUI
                      type="number"
                      label="حداکثر حجم مجاز فایل"
                      placeholder="مثال: 20"
                      disabled={isSubmitting}
                      fullWidth
                      value={fileSize ?? ""}
                      onChange={(value: any) => {
                        const rawValue =
                          typeof value === "object" && value !== null
                            ? value.target?.value
                            : value;

                        setValue(
                          "fileSize",
                          rawValue === "" || rawValue == null
                            ? (undefined as any)
                            : Number(rawValue),
                          {
                            shouldDirty: true,
                            shouldValidate: true,
                          },
                        );
                      }}
                    />
                  )}
                />

                <div className="relative overflow-hidden rounded-2xl bg-gradient-to-br from-emerald-500 to-teal-600 p-5 text-white">
                  <div className="relative z-10">
                    <p className="text-sm text-white/80">
                      حداکثر حجم مجاز هر فایل
                    </p>

                    <div className="flex items-baseline gap-2 mt-2">
                      <span className="text-4xl font-bold tabular-nums">
                        {fileSize || 0}
                      </span>

                      <span className="text-lg font-medium">MB</span>
                    </div>

                    <p className="text-xs text-white/75 mt-3">
                      فایل‌های بزرگ‌تر از این مقدار مجاز به آپلود نیستند.
                    </p>
                  </div>

                  <svg
                    className="absolute -right-5 -bottom-8 opacity-15"
                    width="150"
                    height="150"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="1"
                  >
                    <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" />
                    <path d="m17 8-5-5-5 5" />
                    <path d="M12 3v12" />
                  </svg>
                </div>

                <div className="flex items-start gap-3 rounded-xl bg-amber-50 border border-amber-100 p-4">
                  <span className="text-amber-600 text-lg">ⓘ</span>

                  <p className="text-xs leading-6 text-amber-800">
                    این مقدار باید با محدودیت سمت سرور نیز هماهنگ باشد. تغییر
                    این تنظیم به‌تنهایی جایگزین اعتبارسنجی آپلود در بک‌اند نیست.
                  </p>
                </div>
              </div>
            </section>
          </div>

          {/* Footer */}

          <div className="mt-6 bg-white border border-slate-200 rounded-2xl p-4 flex flex-col sm:flex-row items-center justify-between gap-4">
            <div className="text-xs text-slate-500">
              {isDirty
                ? "تغییرات ذخیره نشده دارید."
                : "تمام تنظیمات در وضعیت ذخیره شده هستند."}
            </div>

            <div className="flex items-center gap-3 w-full sm:w-auto">
              <button
                type="button"
                onClick={handleCancel}
                disabled={isSubmitting || !isDirty}
                className="flex-1 sm:flex-none px-5 py-2.5 rounded-xl border border-slate-200 text-slate-600 text-sm font-medium hover:bg-slate-50 disabled:opacity-40 disabled:cursor-not-allowed transition-colors"
              >
                لغو تغییرات
              </button>

              <button
                type="submit"
                disabled={isSubmitting || !isDirty}
                className="flex-1 sm:flex-none min-w-32 px-6 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-sm font-semibold disabled:opacity-50 disabled:cursor-not-allowed transition-colors flex items-center justify-center gap-2"
              >
                {isSubmitting ? (
                  <>
                    <span className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                    در حال ذخیره
                  </>
                ) : (
                  "ذخیره تنظیمات"
                )}
              </button>
            </div>
          </div>
        </form>
      )}
    </div>
  );
}
