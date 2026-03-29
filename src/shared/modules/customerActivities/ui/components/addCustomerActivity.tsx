import moment from "jalali-moment";
import { useEffect, useState } from "react";
import { z } from "zod";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useAbortableCall } from "@/shared/hooks/useAbortableCall";
import {
  createUserNotification,
  getEmployeeSelectList,
  getGroupSelectList,
  getSupportContractSelectList,
  getUserDetail,
} from "@/shared/services";
import { utils } from "@hassanmojab/react-modern-calendar-datepicker";
import toast from "@/shared/ui/toast";
import { DialogUI } from "@/shared/ui/dialogUI";
import { FormField } from "@/shared/ui/formField";
import { TextAreaUI } from "@/shared/ui/textAreaUI";
import { AutocompleteUI } from "@/shared/ui/autoCompleteUI";
import { SubmitButtons } from "@/shared/ui/submitButtons";
import { DatePickerUI } from "@/shared/ui/datePicker";
import { TextFieldUI } from "@/shared/ui/textFieldUI";
import { MenuItem, Select } from "@mui/material";
import { createCustomerActivity } from "../../services";
import { AddCustomerActivitySchema, MAX_CONTENT_LENGTH } from "../../schema";
import { IAutoCompleteUIOptions } from "@/shared/ui/autoCompleteUI";
import { ILoadMoreParams } from "@/shared/constants/types";
import {
  ActivityType,
  ActivityTypeLabel,
} from "@/shared/constants/enums/activityType";
import {
  ActivityStatus,
  // ActivityStatusLabel,
} from "@/shared/constants/enums/activityStatus";
import {
  ActivityPriorityLevel,
  ActivityPriorityLevelLabel,
} from "@/shared/constants/enums/activityPriorityLevel";
import { getHalfHourlyTimeOptions } from "@/shared/lib/helper/generateTimeSpliting";
// فرض بر وجود این تایپ برای رفع ارور قبلی

interface AddCustomerActivityProps {
  employee?: {
    id: number;
    name: string;
  };
  customerId?: number;
  type?: ActivityType;
  status?: ActivityStatus; // <--- این خط را اضافه کنید
  onClose: () => void;
  revalidateFn?: () => void;
}

// const ActivityStatusOptions = Object.entries(ActivityStatus)
//   .filter(([, v]) => typeof v === "number")
//   .map(([, v]) => ({
//     label: ActivityStatusLabel[v as ActivityStatus],
//     value: v as ActivityStatus,
//   }));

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

const today = utils("fa").getToday();

type IForm = z.infer<typeof AddCustomerActivitySchema>;

export const AddCustomerActivity = ({
  customerId,
  employee,
  type,
  revalidateFn,
  onClose,
}: AddCustomerActivityProps) => {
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

  const [userId, setUserId] = useState<number>()
  const userDetails = getUserDetail()
  useEffect(() => {
    userDetails.then(user => setUserId(user?.data?.userId))
    console.log('userId==>', userId);
  }, [userId])

  const {
    control,
    formState: { errors },
    handleSubmit,
    reset,
    watch,
    setValue,
  } = useForm<IForm>({
    defaultValues: {
      title: "",
      employeeOrGroup: employee
        ? { label: employee.name, value: employee.id }
        : { label: "", value: 0 },
      activityStatus: ActivityStatus.Close,
      priorityLevel: ActivityPriorityLevel.Medium,
      activityType: type ?? ActivityType.Call,
      completionHour: initialCompletionHour,
      reminderHour: initialReminderHour,
      completionTime: null,
      reminderDate: null,
      supportContract: undefined,
      description: null,
    },
    resolver: zodResolver(AddCustomerActivitySchema),
  });

  const [supportContractOptions, setSupportContractOptions] = useState<
    IAutoCompleteUIOptions<string, number, never, string | null>[]
  >([]);


  const [employeeOrGroupOptions, setEmployeeOrGroupOptions] = useState<
    IAutoCompleteUIOptions<string, number>[]
  >([]);


  const loadEmployeeOrGroupOptions = async (
    params: ILoadMoreParams,
    signal?: AbortSignal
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
          { signal }
        ),
        getGroupSelectList(
          {
            Q: params.searchedValue,
            PageNumber: params.PageNumber,
            PageSize: params.PageSize,
          },
          { signal }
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
        params.PageNumber === 1 ? [...newOptions] : [...prev, ...newOptions]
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
  const loadSupportContractOptions = async (
    params: ILoadMoreParams,
    signal?: AbortSignal
  ) => {
    const { data } = await getSupportContractSelectList(
      {
        Q: params.searchedValue,
        CustomerId: customerId ? +customerId : undefined,
        PageNumber: params.PageNumber,
        PageSize: params.PageSize,
      },
      { signal }
    );
    if (!data) return;
    const newOptions = data.list.map((d) => ({
      label: `${d.contractName}  ${d.customerName}`,
      value: d.contractSupportId,
    }));
    setSupportContractOptions((prev) =>
      params.PageNumber === 1 ? [...newOptions] : [...prev, ...newOptions]
    );
    return data;
  };

  const handleClose = () => {
    reset();
    onClose();
  };

  const { isPending, onSubmit } = useAbortableCall(
    async (values: IForm, { signal }) => {
      if (!values.completionTime) return;
      const completionDateObj = values.completionTime;
      const reminderDateObj = values.reminderDate;
      const completionTime = moment(
        `${completionDateObj.year}/${completionDateObj.month}/${completionDateObj.day}`,
        "jYYYY/jMM/jDD"
      )
        .hour(12)
        .minute(0)
        .second(0)
        .toISOString();
      const reminderDate = reminderDateObj
        ? moment(
          `${reminderDateObj.year}/${reminderDateObj.month}/${reminderDateObj.day}`,
          "jYYYY/jMM/jDD"
        )
          .hour(12)
          .minute(0)
          .second(0)
          .toISOString()
        : undefined;
      const supportContract = values.supportContract;

      // استخراج کارمند یا گروه از مقدار ادغام شده
      const selectedValue = values.employeeOrGroup.value;
      let employeeId: number | undefined = undefined;
      let groupId: number | undefined = undefined;

      if (selectedValue > 0) {
        employeeId = selectedValue;
      } else if (selectedValue < 0) {
        groupId = -selectedValue;
      }

      const { message } = await createCustomerActivity(
        {
          title: values.title,
          employeeId: employeeId,
          groupId: groupId,
          activityStatus: values.activityStatus,
          completionHour: String(values.completionHour),
          completionTime,
          priorityLevel: values.priorityLevel,
          reminderDate,
          reminderHour: values.reminderHour
            ? String(values.reminderHour)
            : undefined,
          type: values.activityType,
          contractSupportId: supportContract
            ? supportContract.value
            : undefined,
          description: values.description ?? undefined,
        },
        {
          signal,
        }
      );
      await createUserNotification({
        employeeId: employeeId || 0,
        userId: userId || 0,
        title: values.title,
        description: values.description || "",
        type: values.activityType,
      });
      return message;
    },
    (message) => {
      if (message) toast.success(message);
      if (revalidateFn) revalidateFn();
      handleClose();
    },
    (error) => console.error("ERROR_IN_ADDING_CUSTOMER_FORM", error)
  );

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

  return (
    <DialogUI
      open
      title="افزودن فعالیت"
      onClose={handleClose}
      contentClassName="!pb-16 !pt-4"
      maxWidth="md"
    >
      <form
        onSubmit={handleSubmit(onSubmit)}
        className="grid grid-cols-1 sm:grid-cols-2 gap-y-1 gap-x-3 min-h-[500px]"
      >
        <div className="space-y-0.5! col-span-2">
          <FormField
            control={control}
            name="title"
            errors={errors}
            renderField={(field) => (
              <TextFieldUI
                {...field}
                disabled={isPending}
                label="عنوان"
                required
              />
            )}
          />
        </div>

        {/* فیلد ادغام شده کارمند و گروه */}
        <div className="space-y-0.5!">
          <FormField
            control={control}
            name="employeeOrGroup"
            errors={errors}
            renderField={(field) => (
              <AutocompleteUI
                {...field}
                disabled={isPending}
                label="کارمند یا گروه"
                selectOption={employeeOrGroupOptions}
                onLoadMore={loadEmployeeOrGroupOptions}
                required
              />
            )}
          />
        </div>

        <div className="space-y-0.5!">
          <FormField
            control={control}
            name="activityType"
            errors={errors}
            renderField={(field) => (
              <AutocompleteUI
                {...field}
                disabled={isPending}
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

        <div className="space-y-0.5!">
          <FormField
            control={control}
            name="completionTime"
            errors={errors}
            renderField={(field) => (
              <DatePickerUI
                {...field}
                fullWidth
                disabled={isPending}
                label="تاریخ انجام"
                mode="single"
                minimummDate={today}
                required
              />
            )}
          />
        </div>

        <div className="space-y-0.5!">
          <FormField
            control={control}
            name="completionHour"
            errors={errors}
            renderField={(field) => (
              <Select
                {...field}
                disabled={isPending}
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

        <div className="space-y-0.5!">
          <FormField
            control={control}
            name="reminderDate"
            errors={errors}
            renderField={(field) => (
              <DatePickerUI
                {...field}
                fullWidth
                disabled={isPending}
                label="تاریخ یادآوری"
                mode="single"
                minimummDate={today}
              />
            )}
          />
        </div>

        <div className="space-y-0.5!">
          <FormField
            control={control}
            name="reminderHour"
            errors={errors}
            renderField={(field) => (
              <Select
                {...field}
                disabled={isPending}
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

        {/* {type === undefined && (
          <div className="space-y-0.5!">
            <FormField
              control={control}
              name="activityStatus"
              errors={errors}
              renderField={(field) => (
                <AutocompleteUI
                  {...field}
                  disabled={isPending}
                  label="وضعیت فعالیت"
                  selectOption={ActivityStatusOptions}
                  value={
                    ActivityStatusOptions.find(
                      (o) => o.value === field.value
                    ) || null
                  }
                  onChange={(o) => field.onChange(o ? o.value : null)}
                  required
                />
              )}
            />
          </div>
        )} */}

        <div className="space-y-0.5!">
          <FormField
            control={control}
            name="priorityLevel"
            errors={errors}
            renderField={(field) => (
              <AutocompleteUI
                {...field}
                disabled={isPending}
                label="سطح اولویت"
                selectOption={activityPriorityLevelOptions}
                value={
                  activityPriorityLevelOptions.find(
                    (o) => o.value === field.value
                  ) || null
                }
                onChange={(o) => field.onChange(o ? o.value : null)}
                required
              />
            )}
          />
        </div>

        <div className="space-y-0.5!">
          <FormField
            control={control}
            name="supportContract"
            errors={errors}
            renderField={(field) => (
              <AutocompleteUI
                {...field}
                disabled={isPending}
                value={field.value ?? null}
                label="قرارداد پشتیبانی"
                selectOption={supportContractOptions}
                onLoadMore={loadSupportContractOptions}
              />
            )}
          />
        </div>

        <div className="space-y-0.5! sm:col-span-2">
          <FormField
            control={control}
            name="description"
            errors={errors}
            renderField={(field) => (
              <TextAreaUI
                {...field}
                disabled={isPending}
                fullWidth
                label="متن"
                multiline
                minRows={3}
                maxContextLength={MAX_CONTENT_LENGTH}

              />
            )}
          />
        </div>

        <div className="absolute right-1/2 translate-x-1/2 bottom-0 flex items-center justify-center gap-2 sm:col-span-2">
          <SubmitButtons
            loading={isPending}
            disabled={isPending}
            cancelLabel="لغو"
            onCancel={handleClose}
          />
        </div>
      </form>
    </DialogUI>
  );
};
