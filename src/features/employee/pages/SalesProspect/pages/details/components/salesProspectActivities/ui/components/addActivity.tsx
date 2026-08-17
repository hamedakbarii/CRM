import { addSalesProspectActivity } from "@/features/admin/pages/SalesProspect/services";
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
import { zodResolver } from "@hookform/resolvers/zod";
import type { Resolver } from "react-hook-form";
import { useEffect, useRef, useState } from "react";
import { useParams } from "react-router-dom";
import z from "zod";
import { useSalesProspectActivitiesCtx } from "../context/hooks";
import { useForm } from "react-hook-form";
import { useAppSelector } from "@/app/store/hooks/useAppSelector";
import { AddSalesProspectActivitiesSchema } from "../../schema";
import { MenuItem, Select } from "@mui/material";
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
import { getSalesProspectById } from "@/features/employee/pages/SalesProspect/services";

type IForm = z.infer<typeof AddSalesProspectActivitiesSchema>;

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

export default function AddActivity() {
  const {
    actions: { setActions },
  } = useSalesProspectActivitiesCtx();

  const [employees, setEmployees] = useState<
    IAutoCompleteUIOptions<string, number>[]
  >([]);
  const [employeeOrGroupOptions, setEmployeeOrGroupOptions] = useState<
    IAutoCompleteUIOptions<string, number>[]
  >([]);
  const [defaultEmployee, setDefaultEmployee] = useState<IAutoCompleteUIOptions<
    string,
    number
  > | null>(null);

  const { salesProspectId } = useParams<{ salesProspectId: string }>();
  const today = utils("fa").getToday();
  const timeOptions = getHalfHourlyTimeOptions();
  const { userInfo } = useAppSelector((s) => s.user);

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

  const params = useParams();
  console.log(params);

  const id = params.salesProspectId;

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
  } = useForm<IForm>({
    defaultValues: {
      title: ActivityTypeLabel[ActivityType.Call],
      activityType: 0,
      activityStatus: ActivityStatus.Open,
      priorityLevel: ActivityPriorityLevel.Medium,
      completionTime: today,
      completionHour: initialCompletionHour,
      reminderDate: today,
      reminderHour: initialReminderHour,
      description: "",
      employeeId: defaultEmployee,
      reminderSent: true,
    },
    resolver: zodResolver(AddSalesProspectActivitiesSchema) as Resolver<IForm>,
  });

  const watchedActivityType = watch("activityType");
  const watchedTitle = watch("title");

  const completionTime = watch("completionTime");
  const prevCompletionTime = useRef(completionTime);

  useEffect(() => {
    if (completionTime && prevCompletionTime.current !== completionTime) {
      prevCompletionTime.current = completionTime;
      setValue("reminderDate", completionTime);
    }
  }, [completionTime, setValue]);

  const completionHourValue = watch("completionHour");

  useEffect(() => {
    if (completionHourValue) {
      const calculateReminderTime = (time: string): string => {
        const [hours, minutes] = time.split(":").map(Number);
        const date = new Date();
        date.setHours(hours);
        date.setMinutes(minutes);
        date.setMinutes(date.getMinutes() - 30);
        const newHours = String(date.getHours()).padStart(2, "0");
        const newMinutes = String(date.getMinutes()).padStart(2, "0");
        return `${newHours}:${newMinutes}`;
      };
      const newReminderTime = calculateReminderTime(completionHourValue);
      setValue("reminderHour", newReminderTime);
    }
  }, [completionHourValue, setValue]);

  useEffect(() => {
    const currentTypeLabel =
      ActivityTypeLabel[watchedActivityType as ActivityType];
    if (
      !watchedTitle ||
      watchedTitle === ActivityTypeLabel[ActivityType.Call] ||
      watchedTitle === ActivityTypeLabel[ActivityType.Task]
    ) {
      setValue("title", currentTypeLabel);
    }
  }, [watchedActivityType, watchedTitle, setValue]);

  const toDateString = (date: any): string | undefined => {
    if (!date) return undefined;

    // اگر date از نوع string باشد (ISO یا فرمت دیگر)
    if (typeof date === "string") {
      const parsedDate = moment(date);
      if (!parsedDate.isValid()) return undefined;
      return parsedDate.format("YYYY-MM-DD");
    }

    // اگر date آبجکت شمسی باشد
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

  const onSubmit = async (values: IForm) => {
    if (!salesProspectId) {
      toast.error("شناسه سرنخ یافت نشد");
      return;
    }

    try {
      const response = await addSalesProspectActivity(Number(salesProspectId), {
        title: values.title,
        activityType: values.activityType,
        priorityLevel: values.priorityLevel,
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
      });

      if (response?.data) {
        toast.success("عملیات با موفقیت انجام شد");
      }

      reset();
      setActions((prev) => ({ ...prev, add: false }));
      getSalesProspectById(Number(id));
    } catch (error) {
      console.error("ERROR_IN_ADDING_SALES_PROSPECT_ACTIVITY", error);
    }
  };

  const onerror = (err: any) => {
    console.log("err:", err);
  };

  // load options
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

  useEffect(() => {
    if (userInfo?.employeeId) {
      const defaultEmployee: IAutoCompleteUIOptions<string, number> = {
        label: userInfo.name,
        value: userInfo.employeeId,
      };

      // eslint-disable-next-line react-hooks/set-state-in-effect
      setEmployees([defaultEmployee]);

      setValue("employeeId", userInfo.employeeId);
    }
  }, [userInfo, setValue]);

  useEffect(() => {
    if (userInfo?.employeeId && employees.length === 0) {
      const defaultEmployee: IAutoCompleteUIOptions<string, number> = {
        label: userInfo.name,
        value: userInfo.employeeId,
      };
      // eslint-disable-next-line react-hooks/set-state-in-effect
      setEmployees([defaultEmployee]);
      setValue("employeeId", userInfo.employeeId);
    }
  }, [userInfo, employees.length, setValue]);

  useEffect(() => {
    if (userInfo?.employeeId) {
      const defaultEmp: IAutoCompleteUIOptions<string, number> = {
        label: userInfo.name,
        value: userInfo.employeeId,
      };

      // eslint-disable-next-line react-hooks/set-state-in-effect
      setDefaultEmployee(defaultEmp);
      setEmployees([defaultEmp]);

      // مقدار فرم را به‌عنوان آبجکت تنظیم کنید، نه عدد
      setValue("employeeId", defaultEmp);
    }
  }, [userInfo, setValue]);

  return (
    <DialogUI
      open
      title="افزودن فعالیت سرنخ"
      onClose={() => {
        setActions((prev) => ({ ...prev, add: false }));
        reset();
      }}
      maxWidth="md"
    >
      <form
        onSubmit={handleSubmit(onSubmit, onerror)}
        className="w-full grid grid-cols-2 gap-2 ]"
      >
        <div className="col-span-2 sm:col-span-1">
          <FormField
            control={control}
            name="title"
            errors={errors}
            renderField={(field) => (
              <TextFieldUI
                {...field}
                // disabled={isPending}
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
                // disabled={isPending}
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
                // disabled={isPending}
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
                // disabled={isPending}
                label="کارمند"
                selectOption={employeeOrGroupOptions}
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
                // disabled={isPending}
                label="تاریخ انجام"
                mode="single"
                minimummDate={today}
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
                // disabled={isPending}
                fullWidth
                size="small"
                required
                displayEmpty
                renderValue={(value) =>
                  value
                    ? timeOptions.find((t) => t.value === value)?.label
                    : "انتخاب ساعت"
                }
              >
                {timeOptions.map((o) => (
                  <MenuItem key={o.label} value={o.value}>
                    <div className="flex items-center gap-2">
                      <p>{o.label}</p>
                    </div>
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
                // disabled={isPending}
                label="تاریخ یادآوری"
                mode="single"
                minimummDate={today}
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
                // disabled={isPending}
                fullWidth
                size="small"
                displayEmpty
                renderValue={(value) =>
                  value
                    ? timeOptions.find((t) => t.value === value)?.label
                    : "انتخاب ساعت"
                }
              >
                <MenuItem value="" disabled>
                  <span className="text-gray-400">انتخاب ساعت یادآوری</span>
                </MenuItem>
                {timeOptions.map((o) => (
                  <MenuItem key={o.label} value={o.value}>
                    <div className="flex items-center gap-2">
                      <p>{o.label}</p>
                    </div>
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
                // disabled={isPending}
                fullWidth
                label="متن"
                multiline
                minRows={5}
                maxContextLength={MAX_CONTENT_LENGTH}
              />
            )}
          />
        </div>

        <div className="col-span-2">
          <SubmitButtons
            onCancel={() => {
              setActions((prev) => ({ ...prev, add: false }));
              reset();
            }}
          />
        </div>
      </form>
    </DialogUI>
  );
}
