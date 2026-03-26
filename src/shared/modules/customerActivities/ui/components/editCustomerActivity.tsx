import moment from "jalali-moment";
import { useState, useEffect } from "react"; // useEffect اضافه شد
import { z } from "zod";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { editCustomerActivity } from "../../services";
import { useAbortableCall } from "@/shared/hooks/useAbortableCall";
import {
  getEmployeeSelectList,
  getGroupSelectList,
  getSupportContractSelectList,
} from "@/shared/services";
import { convertISOToDayValue } from "@/shared/lib/helper/dateTimeHelper";
import { utils } from "@hassanmojab/react-modern-calendar-datepicker";
import toast from "@/shared/ui/toast";
import { DialogUI } from "@/shared/ui/dialogUI";
import { FormField } from "@/shared/ui/formField";
import { TextAreaUI } from "@/shared/ui/textAreaUI";
import { AutocompleteUI } from "@/shared/ui/autoCompleteUI";
import { SubmitButtons } from "@/shared/ui/submitButtons";
import { DatePickerUI } from "@/shared/ui/datePicker";
import { TextFieldUI } from "@/shared/ui/textFieldUI";
import { useCustomerActivitiesCtx } from "../context/hooks";
import { AddCustomerActivitySchema, MAX_CONTENT_LENGTH } from "../../schema";
import { IAutoCompleteUIOptions } from "@/shared/ui/autoCompleteUI";
import { ILoadMoreParams } from "@/shared/constants/types";
import {
  ActivityType,
  ActivityTypeLabel,
} from "@/shared/constants/enums/activityType";
import {
  ActivityStatus,
  ActivityStatusLabel,
} from "@/shared/constants/enums/activityStatus";
import {
  ActivityPriorityLevel,
  ActivityPriorityLevelLabel,
} from "@/shared/constants/enums/activityPriorityLevel";
import { getHalfHourlyTimeOptions } from "@/shared/lib/helper/generateTimeSpliting";
import { MenuItem, Select } from "@mui/material";

interface EditCustomerActivityProps {
  onClose: () => void;
}

const ActivityStatusOptions = Object.entries(ActivityStatus)
  .filter(([, v]) => typeof v === "number")
  .map(([, v]) => ({
    label: ActivityStatusLabel[v as ActivityStatus],
    value: v as ActivityStatus,
  }));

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

export const EditCustomerActivity = ({
  onClose,
}: EditCustomerActivityProps) => {
  const timeOptions = getHalfHourlyTimeOptions();

  const {
    states: { customerId, type, customerActivity, selectedCustomerActivity },
    handlers: { getCustomerActivitiesList },
  } = useCustomerActivitiesCtx();

  const {
    control,
    formState: { errors },
    handleSubmit,
    reset,
  } = useForm<IForm>({
    defaultValues: {
      title: "",
      employee: { label: "", value: 0 },
      activityStatus: ActivityStatus.Open,
      priorityLevel: ActivityPriorityLevel.Medium,
      completionHour: moment(new Date()).format("HH:mm"),
      reminderHour: undefined,
      activityType: ActivityType.Call,
      supportContract: undefined,
      completionTime: null,
      reminderDate: null,
      description: "",
      group: null,
    },
    resolver: zodResolver(AddCustomerActivitySchema),
  });

  // اصلاح: اضافه کردن useEffect برای به‌روزرسانی فرم هنگام دریافت داده
  useEffect(() => {
    if (customerActivity) {
      reset({
        title: customerActivity.title ?? "",
        employee: {
          label: selectedCustomerActivity?.employeeFullName ?? "",
          value: customerActivity.employeeId ?? 0,
        },
        activityStatus: customerActivity.activityStatus ?? ActivityStatus.Open,
        priorityLevel:
          customerActivity.priorityLevel ?? ActivityPriorityLevel.Medium,
        completionHour: customerActivity.completionHour
          ? moment(customerActivity.completionHour, "HH:mm").format("HH:mm")
          : moment(new Date()).format("HH:mm"),
        reminderHour: customerActivity.reminderHour
          ? moment(customerActivity.reminderHour, "HH:mm").format("HH:mm")
          : "",
        activityType: customerActivity.type ?? ActivityType.Call,
        supportContract: customerActivity.contractSupport
          ? {
              label: customerActivity.contractSupport.contractName,
              value: customerActivity.contractSupport.contractSupportId,
            }
          : undefined,
        completionTime: customerActivity.completionTime
          ? convertISOToDayValue(customerActivity.completionTime)
          : null,
        reminderDate: customerActivity.reminderDate
          ? convertISOToDayValue(customerActivity.reminderDate)
          : null,
        description: customerActivity.description ?? "",
        group:
          customerActivity.groupId && customerActivity.groupName
            ? {
                label: customerActivity.groupName,
                value: customerActivity.groupId,
              }
            : null,
      });
    }
  }, [customerActivity, selectedCustomerActivity, reset]);

  const [supportContractOptions, setSupportContractOptions] = useState<
    IAutoCompleteUIOptions<string, number, never, string | null>[]
  >([]);
  const [employeeOptions, setٍEmployeeOptions] = useState<
    IAutoCompleteUIOptions<string, number>[]
  >([]);
  const [groupOptions, setٍGroupOptions] = useState<
    IAutoCompleteUIOptions<string, number>[]
  >([]);

  const loadEmployeeOptions = async (
    params: ILoadMoreParams,
    signal?: AbortSignal
  ) => {
    const { data } = await getEmployeeSelectList(
      {
        Q: params.searchedValue,
        PageNumber: params.PageNumber,
        PageSize: params.PageSize,
      },
      { signal }
    );
    if (!data) return;
    const newOptions = data.list.map((d) => ({
      label: d.employeeName,
      value: d.employeeId,
    }));
    setٍEmployeeOptions((prev) =>
      params.PageNumber === 1 ? [...newOptions] : [...prev, ...newOptions]
    );
    return data;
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
      label: d.contractName,
      value: d.contractSupportId,
    }));
    setSupportContractOptions((prev) =>
      params.PageNumber === 1 ? [...newOptions] : [...prev, ...newOptions]
    );
    return data;
  };

  const loadGroupOptions = async (
    params: ILoadMoreParams,
    signal?: AbortSignal
  ) => {
    const { data } = await getGroupSelectList(
      {
        Q: params.searchedValue,
        PageNumber: params.PageNumber,
        PageSize: params.PageSize,
      },
      { signal }
    );
    if (!data) return;
    const newOptions = data.list.map((d) => ({
      label: d.name,
      value: d.id,
    }));
    setٍGroupOptions((prev) =>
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
      if (!values.completionTime || !customerActivity) return;

      const completionDateObj = values.completionTime;

      // --- اصلاح مهم: تنظیم ساعت روی ۱۲ تا با تغییر تایم‌زون روز عقب نرود ---
      const completionTime = moment(
        `${completionDateObj.year}/${completionDateObj.month}/${completionDateObj.day}`,
        "jYYYY/jMM/jDD"
      )
        .hour(12)
        .minute(0)
        .second(0)
        .toISOString();

      const reminderDateObj = values.reminderDate;
      let reminderDate: string | undefined = undefined;

      if (reminderDateObj) {
        // --- همین اصلاح را برای یادآوری هم انجام می‌دهیم ---
        reminderDate = moment(
          `${reminderDateObj.year}/${reminderDateObj.month}/${reminderDateObj.day}`,
          "jYYYY/jMM/jDD"
        )
          .hour(12)
          .minute(0)
          .second(0)
          .toISOString();
      }

      const supportContract = values.supportContract;

      const { message } = await editCustomerActivity(
        {
          id: customerActivity.customerActivityId,
          title: values.title,
          employeeId: values.employee.value,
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
          groupId: values.group ? values.group.value : undefined,
        },
        {
          signal,
        }
      );
      return message;
    },
    (message) => {
      if (message) toast.success(message);
      getCustomerActivitiesList({});
      handleClose();
    },
    (error) => console.error("ERROR_IN_EDITING_CUSTOMER_FORM", error)
  );

  return (
    <DialogUI
      open
      title={`ویرایش فعالیت ${customerActivity?.title}`}
      onClose={handleClose}
      contentClassName="!pb-12 !pt-4"
      maxWidth="md"
    >
      <form
        onSubmit={handleSubmit(onSubmit)}
        className="grid grid-cols-1 sm:grid-cols-2 gap-3 min-h-[500px]"
      >
        <div className="!space-y-1 sm:col-span-2">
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
        <div className="!space-y-1">
          <FormField
            control={control}
            name="employee"
            errors={errors}
            renderField={(field) => (
              <AutocompleteUI
                {...field}
                disabled={isPending}
                label="کارمند"
                selectOption={employeeOptions}
                onLoadMore={loadEmployeeOptions}
              />
            )}
          />
        </div>
        <div className="!space-y-1">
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
        <div className="!space-y-1">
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
        <div className="!space-y-1">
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
        <div className="!space-y-1">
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
        <div className="!space-y-1">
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
                // اصلاح: حذف required و اصلاح لیبل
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
        {type === undefined && (
          <div className="!space-y-1">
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
        )}
        <div className="!space-y-1">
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
        <div className="!space-y-1">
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
        <div className="!space-y-1">
          <FormField
            control={control}
            name="group"
            errors={errors}
            renderField={(field) => (
              <AutocompleteUI
                {...field}
                disabled={isPending}
                label="گروه"
                selectOption={groupOptions}
                onLoadMore={loadGroupOptions}
              />
            )}
          />
        </div>
        <div className="!space-y-1 sm:col-span-2">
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
                minRows={5}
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
// function getCalendarLocale() {
//   throw new Error("Function not implemented.");
// }
