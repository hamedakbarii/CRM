// WorkingHours.tsx
import { useEffect, useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import toast from "react-hot-toast";
import { TextFieldUI } from "@/shared/ui/textFieldUI";
import { FormField } from "@/shared/ui/formField";
import { SubmitButtons } from "@/shared/ui/submitButtons";
import { addSetting, getSettings, updateSetting } from "../services";
import { IAddSetting } from "../services/models";

// Schema validation با zod
const workingHoursSchema = z
  .object({
    openingTime: z
      .string()
      .min(1, "ساعت شروع کار الزامی است")
      .regex(
        /^([0-1]?[0-9]|2[0-3]):[0-5][0-9]:[0-5][0-9]$/,
        "فرمت ساعت باید HH:mm:ss باشد",
      ),
    closingTime: z
      .string()
      .min(1, "ساعت پایان کار الزامی است")
      .regex(
        /^([0-1]?[0-9]|2[0-3]):[0-5][0-9]:[0-5][0-9]$/,
        "فرمت ساعت باید HH:mm:ss باشد",
      ),
    durationActivity: z
      .string()
      .min(1, "مدت زمان فعالیت الزامی است")
      .regex(
        /^([0-1]?[0-9]|2[0-3]):[0-5][0-9]:[0-5][0-9]$/,
        "فرمت مدت زمان باید HH:mm:ss باشد",
      ),
  })
  .refine(
    (data) => {
      const opening = data.openingTime.split(":").map(Number);
      const closing = data.closingTime.split(":").map(Number);

      const openingMinutes = opening[0] * 60 + opening[1];
      const closingMinutes = closing[0] * 60 + closing[1];

      return closingMinutes > openingMinutes;
    },
    {
      message: "ساعت پایان کار باید بعد از ساعت شروع کار باشد",
      path: ["closingTime"],
    },
  );

type IWorkingHoursForm = z.infer<typeof workingHoursSchema>;

export default function WorkingHours() {
  const [isLoading, setIsLoading] = useState(false);
  const [settingId, setSettingId] = useState<number | null>(null);
  const [isEditing, setIsEditing] = useState(false);

  const {
    control,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<IWorkingHoursForm>({
    resolver: zodResolver(workingHoursSchema),
    defaultValues: {
      openingTime: "09:00:00",
      closingTime: "17:00:00",
      durationActivity: "00:30:00",
    },
  });

  const loadSettings = async () => {
    setIsLoading(true);
    try {
      const response = await getSettings();
      console.log("Response:", response); // برای دیباگ

      // بررسی ساختار ریسپانس
      if (response?.data) {
        // اگر دیتا آرایه است
        if (Array.isArray(response.data) && response.data.length > 0) {
          const setting = response.data[0];
          setSettingId(setting.id || 1); // اگر id نداره، از 1 استفاده کن
          setIsEditing(true);
          reset({
            openingTime: setting.openingTime,
            closingTime: setting.closingTime,
            durationActivity: setting.durationActivity,
          });
        }
        // اگر دیتا یک شیء است (مثل ریسپانس شما)
        else if (
          typeof response.data === "object" &&
          !Array.isArray(response.data)
        ) {
          const setting = response.data;
          // اگر id نداره، از یک مقدار پیش‌فرض استفاده کن
          setSettingId(setting.id || 1);
          setIsEditing(true);
          reset({
            openingTime: setting.openingTime,
            closingTime: setting.closingTime,
            durationActivity: setting.durationActivity,
          });
        } else {
          setIsEditing(false);
          setSettingId(null);
        }
      } else {
        setIsEditing(false);
        setSettingId(null);
      }
    } catch (error) {
      console.error("Error loading settings:", error);
      toast.error("خطا در بارگذاری تنظیمات");
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    loadSettings();
  }, []);

  const onSubmit = async (values: IWorkingHoursForm) => {
    try {
      const params: IAddSetting = {
        openingTime: values.openingTime,
        closingTime: values.closingTime,
        durationActivity: values.durationActivity,
      };

      let response;
      if (isEditing && settingId) {
        response = await updateSetting(settingId, params);
        toast.success("تنظیمات با موفقیت ویرایش شد");
      } else {
        response = await addSetting(params);
        toast.success("تنظیمات با موفقیت ثبت شد");
      }

      // به‌روزرسانی state بعد از موفقیت
      if (response?.data) {
        // اگر response.data id داره
        if (response.data.id) {
          setSettingId(response.data.id);
        }
        setIsEditing(true);
        // آپدیت کردن فرم با مقادیر جدید
        reset({
          openingTime: response.data.openingTime || values.openingTime,
          closingTime: response.data.closingTime || values.closingTime,
          durationActivity:
            response.data.durationActivity || values.durationActivity,
        });
      }
    } catch (error) {
      console.error("Error saving settings:", error);
      toast.error("خطا در ذخیره تنظیمات");
    }
  };

  //   const handleDelete = async () => {
  //     if (!settingId) return;

  //     if (!confirm("آیا از حذف تنظیمات ساعت کاری اطمینان دارید؟")) return;

  //     setIsLoading(true);
  //     try {
  //       await deleteSetting(settingId);
  //       toast.success("تنظیمات با موفقیت حذف شد");
  //       setIsEditing(false);
  //       setSettingId(null);
  //       reset({
  //         openingTime: "09:00:00",
  //         closingTime: "17:00:00",
  //         durationActivity: "00:30:00",
  //       });
  //     } catch (error) {
  //       console.error("Error deleting settings:", error);
  //       toast.error("خطا در حذف تنظیمات");
  //     } finally {
  //       setIsLoading(false);
  //     }
  //   };

  const handleCancel = () => {
    if (isEditing && settingId) {
      loadSettings();
    } else {
      reset({
        openingTime: "09:00:00",
        closingTime: "17:00:00",
        durationActivity: "00:30:00",
      });
    }
  };

  return (
    <div className="relative h-full">
      <h2 className="text-xl p-4">تنظیمات ساعت کاری</h2>

      <form onSubmit={handleSubmit(onSubmit)} className="space-y-6! p-4">
        <FormField
          control={control}
          name="openingTime"
          errors={errors}
          renderField={(field) => (
            <TextFieldUI
              {...field}
              label="ساعت شروع کار"
              placeholder="مثال: 09:00:00"
              disabled={isSubmitting || isLoading}
              fullWidth
              //   helperText="فرمت: HH:mm:ss"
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
              placeholder="مثال: 17:00:00"
              disabled={isSubmitting || isLoading}
              fullWidth
              //   helperText="فرمت: HH:mm:ss"
            />
          )}
        />

        <FormField
          control={control}
          name="durationActivity"
          errors={errors}
          renderField={(field) => (
            <TextFieldUI
              {...field}
              label="فاصله زمانی"
              placeholder="مثال: 00:30:00"
              disabled={isSubmitting || isLoading}
              fullWidth
              //   helperText="فرمت: HH:mm:ss"
            />
          )}
        />

        <div className="absolute left-1/2 -translate-x-1/2 bottom-0 flex justify-center gap-4 pt-4">
          <SubmitButtons
            loading={isSubmitting}
            disabled={isSubmitting || isLoading}
            isShowCancelBtn={false}
            onCancel={handleCancel}
            submitLabel={"ثبت"}
          />
        </div>
      </form>
    </div>
  );
}
