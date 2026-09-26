/* eslint-disable react-hooks/preserve-manual-memoization */
/* eslint-disable react-hooks/set-state-in-effect */
import { ILoadMoreParams } from "@/shared/constants/types";
import { getEmployeeSelectList, getGroupSelectList } from "@/shared/services";
import {
  AutocompleteUI,
  IAutoCompleteUIOptions,
} from "@/shared/ui/autoCompleteUI";
import { DatePickerUI } from "@/shared/ui/datePicker";
import { DialogUI } from "@/shared/ui/dialogUI";
import { FormField } from "@/shared/ui/formField";
import { SubmitButtons } from "@/shared/ui/submitButtons";
import { TextFieldUI } from "@/shared/ui/textFieldUI";
import toast from "@/shared/ui/toast";
import { utils } from "@hassanmojab/react-modern-calendar-datepicker";

import { useEffect, useRef, useState } from "react";
import { useParams } from "react-router-dom";
import { useSalesOpportunityActivitiesCtx } from "../context/hooks";
import { useForm } from "react-hook-form";

import { Checkbox, MenuItem, Select } from "@mui/material";
import { getHalfHourlyTimeOptions } from "@/shared/lib/helper/generateTimeSpliting";
import { TextAreaUI } from "@/shared/ui/textAreaUI";
import {
  ActivityType,
  ActivityTypeLabel,
} from "@/shared/constants/enums/activityType";
import {
  ActivityPriorityLevel,
  ActivityPriorityLevelLabel,
} from "@/shared/constants/enums/activityPriorityLevel";
import { MAX_CONTENT_LENGTH } from "@/shared/modules/customerActivities/schema";
import moment from "jalali-moment";
import { ActivityStatus } from "@/shared/constants/enums/activityStatus";

import {
  getOpportunityActivityById,
  updateOpportunityActivity,
} from "../../services";

// Helpers
const extractTimeFromISO = (isoDate?: string) => {
  if (!isoDate) return "";

  const momentDate = moment(isoDate);
  if (!momentDate.isValid()) return "";

  return momentDate.format("HH:mm");
};

const normalizeTime = (time?: string) => {
  if (!time) return "";

  const match = time.match(/(\d{1,2}):(\d{2})/);
  if (!match) return "";

  return `${match[1].padStart(2, "0")}:${match[2]}`;
};

const convertToJalaliDate = (isoDate: string | undefined, fallback: any) => {
  if (!isoDate) return fallback;

  const momentDate = moment(isoDate);
  if (!momentDate.isValid()) return fallback;

  const jalali = momentDate.locale("fa").format("YYYY/MM/DD").split("/");
  return {
    year: parseInt(jalali[0]),
    month: parseInt(jalali[1]),
    day: parseInt(jalali[2]),
  };
};

const calculateReminderTime = (time: string): string => {
  const [hours, minutes] = time.split(":").map(Number);
  const date = new Date();
  date.setHours(hours);
  date.setMinutes(minutes);
  date.setMinutes(date.getMinutes() - 15);
  const newHours = String(date.getHours()).padStart(2, "0");
  const newMinutes = String(date.getMinutes()).padStart(2, "0");
  return `${newHours}:${newMinutes}`;
};

// Options
const activityPriorityLevelOptions = Object.entries(ActivityPriorityLevel)
  .filter(([, v]) => typeof v === "number")
  .map(([, v]) => ({
    label: ActivityPriorityLevelLabel[v as ActivityPriorityLevel],
    value: v as ActivityPriorityLevel,
  }));

const activityTypeOptions = Object.entries(ActivityType)
  .filter(([, v]) => typeof v === "number")
  .map(([, v]) => ({
    label: ActivityTypeLabel[v as ActivityType],
    value: v as ActivityType,
  }));

export default function EditActivity({
  onActivityUpdated,
}: {
  onActivityUpdated: () => void;
}) {
  const {
    states: { selectedActivity },
    actions: { setActions },
  } = useSalesOpportunityActivitiesCtx();

  const [employeeOrGroupOptions, setEmployeeOrGroupOptions] = useState<
    IAutoCompleteUIOptions<string, number>[]
  >([]);
  const [isLoading, setIsLoading] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const { id: salesOpportunityId } = useParams<{ id: string }>();
  const today = utils("fa").getToday();
  const timeOptions = getHalfHourlyTimeOptions();

  const getRoundedTime = (date: Date) => {
    const minutes = date.getMinutes();
    let roundedMinutes: number;
    if (minutes < 15) {
      roundedMinutes = 0;
    } else if (minutes < 45) {
      roundedMinutes = 30;
    } else {
      roundedMinutes = 0;
      date.setHours(date.getHours() + 1);
    }
    date.setMinutes(roundedMinutes);
    const hours = String(date.getHours()).padStart(2, "0");
    const newMinutes = String(date.getMinutes()).padStart(2, "0");
    return `${hours}:${newMinutes}`;
  };

  const now = new Date();
  const initialCompletionHour = getRoundedTime(now);
  const initialReminderDate = new Date(now);
  initialReminderDate.setMinutes(initialReminderDate.getMinutes() - 30);
  const initialReminderHour = getRoundedTime(initialReminderDate);

  const {
    control,
    formState: { errors },
    handleSubmit,
    reset,
    setValue,
    watch,
  } = useForm<any>({
    defaultValues: {
      title: "",
      activityType: ActivityType.Call,
      activityStatus: ActivityStatus.Open,
      priorityLevel: ActivityPriorityLevel.Medium,
      completionTime: today,
      completionHour: initialCompletionHour,
      reminderDate: today,
      reminderHour: initialReminderHour,
      description: "",
      employeeId: undefined,
      reminderSent: true,
      done: false,
    },
  });

  const completionTime = watch("completionTime");
  const completionHourValue = watch("completionHour");

  const prevCompletionTime = useRef(completionTime);
  const isDataLoaded = useRef(false);

  // match completionTime with reminder time
  useEffect(() => {
    if (!isDataLoaded.current) {
      prevCompletionTime.current = completionTime;
      return;
    }

    if (completionTime && prevCompletionTime.current !== completionTime) {
      prevCompletionTime.current = completionTime;
      setValue("reminderDate", completionTime);
    }
  }, [completionTime, setValue]);

  useEffect(() => {
    if (!isDataLoaded.current) return;
    if (!completionHourValue) return;

    setValue("reminderHour", calculateReminderTime(completionHourValue));
  }, [completionHourValue, setValue]);

  const closeDialog = () => {
    setActions((prev) => ({ ...prev, edit: false }));
    reset();
  };

  const toDateString = (date: any): string | undefined => {
    if (!date) return undefined;

    if (typeof date === "string") {
      const parsedDate = moment(date);
      if (!parsedDate.isValid()) return undefined;
      return parsedDate.format("YYYY-MM-DD");
    }

    if (date.year && date.month && date.day) {
      const parsedDate = moment.from(
        `${date.year}/${date.month}/${date.day}`,
        "fa",
        "YYYY/MM/DD",
      );
      if (!parsedDate.isValid()) return undefined;
      return parsedDate.format("YYYY-MM-DD");
    }

    return undefined;
  };

  const onSubmit = async (values: any) => {
    if (!salesOpportunityId) {
      toast.error("شناسه سرنخ یافت نشد");
      return;
    }

    setIsSubmitting(true);

    try {
      const activityData = {
        title: values.title,
        activityType: values.activityType,
        priorityLevel: values.priorityLevel,
        activityStatus: values.done
          ? ActivityStatus.Close
          : ActivityStatus.Open,
        completionTime: values.completionTime
          ? toDateString(values.completionTime)
          : undefined,
        completionHour: values.completionHour,
        reminderDate: values.reminderDate
          ? toDateString(values.reminderDate)
          : undefined,
        reminderHour: values.reminderHour,
        description: values.description,
        employeeId: values.employeeId?.value,
        reminderSent: true,
      };

      await updateOpportunityActivity(selectedActivity.id, activityData);

      toast.success("فعالیت با موفقیت ویرایش شد");
      onActivityUpdated();

      closeDialog();
    } catch (error) {
      console.error("ERROR_IN_UPDATING_SALES_OPPORTUNITY_ACTIVITY", error);
      toast.error("خطا در ویرایش فعالیت");
    } finally {
      setIsSubmitting(false);
    }
  };

  const onError = () => {
    toast.error("لطفاً فرم را به درستی پر کنید");
  };

  const fetchData = async () => {
    if (!salesOpportunityId || !selectedActivity?.id) return;

    const fallbackDate = utils("fa").getToday();
    setIsLoading(true);

    try {
      const response = await getOpportunityActivityById(selectedActivity.id);
      const activity = response?.data ?? response;

      if (!activity) return;

      const initialCompletionTime = convertToJalaliDate(
        activity.completionTime,
        fallbackDate,
      );

      reset({
        title: activity.title || "",
        activityType: activity.type?.key ?? ActivityType.Call,
        priorityLevel:
          activity.priorityLevel?.key ?? ActivityPriorityLevel.Medium,
        completionTime: initialCompletionTime,
        completionHour:
          normalizeTime(activity.completionHour) ||
          extractTimeFromISO(activity.completionTime) ||
          initialCompletionHour,
        reminderDate: convertToJalaliDate(activity.reminderDate, fallbackDate),
        reminderHour:
          normalizeTime(activity.reminderHour) ||
          extractTimeFromISO(activity.reminderDate) ||
          initialReminderHour,
        description: activity.description || "",
        employeeId: activity.employee?.id
          ? {
              label: activity.employee.name,
              value: activity.employee.id,
            }
          : undefined,
        reminderSent: activity.reminderSent ?? true,
        done: activity.activityStatus?.key === ActivityStatus.Close,
      });

      // فعال‌سازی هماهنگی بعد از لود دیتا + ست کردن مقدار مرجع
      prevCompletionTime.current = initialCompletionTime;
      isDataLoaded.current = true;
    } catch (error) {
      console.error("ERROR_FETCHING_ACTIVITY", error);
      toast.error("خطا در دریافت اطلاعات فعالیت");
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  const loadEmployeeOrGroupOptions = async (
    params: ILoadMoreParams,
    signal?: AbortSignal,
  ): Promise<
    { list: { id: number; name: string }[]; pagination: any } | undefined
  > => {
    try {
      const [empRes, groupRes] = await Promise.all([
        getEmployeeSelectList(
          {
            Q: params.searchedValue,
            PageNumber: params.PageNumber,
            PageSize: params.PageSize,
          },
          { signal },
        ),
        getGroupSelectList(
          {
            Q: params.searchedValue,
            PageNumber: params.PageNumber,
            PageSize: params.PageSize,
          },
          { signal },
        ),
      ]);

      const newOptions: IAutoCompleteUIOptions<string, number>[] = [];

      if (empRes?.data?.list) {
        empRes.data.list.forEach((d) => {
          newOptions.push({
            label: d.employeeName,
            value: d.employeeId,
          });
        });
      }

      if (groupRes?.data?.list) {
        groupRes.data.list.forEach((d) => {
          newOptions.push({
            label: `گروه: ${d.name}`,
            value: -d.id,
          });
        });
      }

      setEmployeeOrGroupOptions((prev) =>
        params.PageNumber === 1 ? [...newOptions] : [...prev, ...newOptions],
      );

      const combinedList: { id: number; name: string }[] = [];

      if (empRes?.data?.list) {
        empRes.data.list.forEach((d) => {
          combinedList.push({ id: d.employeeId, name: d.employeeName });
        });
      }

      if (groupRes?.data?.list) {
        groupRes.data.list.forEach((d) => {
          combinedList.push({ id: -d.id, name: `گروه: ${d.name}` });
        });
      }

      return {
        list: combinedList,
        pagination: empRes?.data?.pagination ||
          groupRes?.data?.pagination || { totalPages: 1 },
      };
    } catch (error) {
      console.log(error);
      return {
        list: [],
        pagination: { totalPages: 1 },
      };
    }
  };

  return (
    <DialogUI
      open
      title="ویرایش فعالیت فرصت"
      onClose={closeDialog}
      maxWidth="md"
    >
      <form
        onSubmit={handleSubmit(onSubmit, onError)}
        className="w-full grid grid-cols-2 gap-2"
      >
        <div className="col-span-2 sm:col-span-1">
          <FormField
            control={control}
            name="title"
            errors={errors}
            renderField={(field) => (
              <TextFieldUI
                {...field}
                disabled={isLoading || isSubmitting}
                label="عنوان"
                required
              />
            )}
          />
        </div>

        <div className="col-span-2 sm:col-span-1">
          <FormField
            control={control}
            name="activityType"
            errors={errors}
            renderField={(field) => (
              <AutocompleteUI
                {...field}
                disabled={isLoading || isSubmitting}
                label="نوع فعالیت"
                selectOption={activityTypeOptions}
                value={
                  activityTypeOptions.find((o) => o.value === field.value) ||
                  null
                }
                onChange={(o) => field.onChange(o ? o.value : null)}
                required
              />
            )}
          />
        </div>

        <div className="col-span-2 sm:col-span-1">
          <FormField
            control={control}
            name="priorityLevel"
            errors={errors}
            renderField={(field) => (
              <AutocompleteUI
                {...field}
                disabled={isLoading || isSubmitting}
                label="سطح اولویت"
                selectOption={activityPriorityLevelOptions}
                value={
                  activityPriorityLevelOptions.find(
                    (o) => o.value === field.value,
                  ) || null
                }
                onChange={(o) => field.onChange(o ? o.value : null)}
                required
              />
            )}
          />
        </div>

        <div className="col-span-2 sm:col-span-1">
          <FormField
            control={control}
            name="employeeId"
            errors={errors}
            renderField={(field) => (
              <AutocompleteUI
                {...field}
                disabled={isLoading || isSubmitting}
                label="کارمند"
                selectOption={employeeOrGroupOptions}
                value={field.value ?? null}
                onLoadMore={loadEmployeeOrGroupOptions}
                required
              />
            )}
          />
        </div>

        <div className="col-span-2 sm:col-span-1">
          <FormField
            control={control}
            name="completionTime"
            errors={errors}
            renderField={(field) => (
              <DatePickerUI
                {...field}
                fullWidth
                disabled={isLoading || isSubmitting}
                label="تاریخ انجام"
                mode="single"
                required
              />
            )}
          />
        </div>

        <div className="col-span-2 sm:col-span-1">
          <FormField
            control={control}
            name="completionHour"
            errors={errors}
            renderField={(field) => (
              <Select
                {...field}
                value={field.value || ""}
                onChange={(e) => field.onChange(e.target.value)}
                disabled={isLoading || isSubmitting}
                fullWidth
                size="small"
                required
                displayEmpty
              >
                <MenuItem value="" disabled>
                  <span className="text-gray-400">انتخاب ساعت انجام</span>
                </MenuItem>
                {timeOptions.map((o) => (
                  <MenuItem key={o.value} value={o.value}>
                    {o.label}
                  </MenuItem>
                ))}
              </Select>
            )}
          />
        </div>

        <div className="col-span-2 sm:col-span-1">
          <FormField
            control={control}
            name="reminderDate"
            errors={errors}
            renderField={(field) => (
              <DatePickerUI
                {...field}
                fullWidth
                disabled={isLoading || isSubmitting}
                label="تاریخ یادآوری"
                mode="single"
              />
            )}
          />
        </div>

        <div className="col-span-2 sm:col-span-1">
          <FormField
            control={control}
            name="reminderHour"
            errors={errors}
            renderField={(field) => (
              <Select
                {...field}
                value={field.value || ""}
                onChange={(e) => field.onChange(e.target.value)}
                disabled={isLoading || isSubmitting}
                fullWidth
                size="small"
                displayEmpty
              >
                <MenuItem value="" disabled>
                  <span className="text-gray-400">انتخاب ساعت یادآوری</span>
                </MenuItem>
                {timeOptions.map((o) => (
                  <MenuItem key={o.value} value={o.value}>
                    {o.label}
                  </MenuItem>
                ))}
              </Select>
            )}
          />
        </div>

        <div className="col-span-2">
          <FormField
            control={control}
            name="description"
            errors={errors}
            renderField={(field) => (
              <TextAreaUI
                {...field}
                disabled={isLoading || isSubmitting}
                fullWidth
                label="توضیحات"
                multiline
                minRows={5}
                maxContextLength={MAX_CONTENT_LENGTH}
              />
            )}
          />
        </div>

        <div className="col-span-2 flex items-center gap-2">
          <FormField
            control={control}
            name="done"
            errors={errors}
            renderField={(field) => (
              <Checkbox
                {...field}
                checked={field.value || false}
                disabled={isLoading || isSubmitting}
                onChange={(e) => {
                  const isChecked = e.target.checked;
                  field.onChange(isChecked);
                  setValue(
                    "activityStatus",
                    isChecked ? ActivityStatus.Close : ActivityStatus.Open,
                  );
                }}
              />
            )}
          />
          <span>انجام شده</span>
        </div>

        <div className="col-span-2">
          <SubmitButtons
            loading={isSubmitting}
            submitLabel="ثبت"
            onCancel={closeDialog}
          />
        </div>
      </form>
    </DialogUI>
  );
}
