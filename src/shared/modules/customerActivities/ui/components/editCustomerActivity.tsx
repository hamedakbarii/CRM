import moment from "jalali-moment";
import { useState } from "react";
import { z } from "zod";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";

import { editCustomerActivity } from "../../services";
import { useAbortableCall } from "@/shared/hooks/useAbortableCall";
import {
  getEmployeeSelectList,
  getSupportContractSelectList,
} from "@/shared/services";
import { convertISOToDayValue } from "@/shared/lib/helper/dateTimeHelper";
import { utils } from "@hassanmojab/react-modern-calendar-datepicker";
import { timeToQueryString } from "@/shared/lib/helper/timeToQueryString";

import toast from "@/shared/ui/toast";
import { DialogUI } from "@/shared/ui/dialogUI";
import { FormField } from "@/shared/ui/formField";
import { TextAreaUI } from "@/shared/ui/textAreaUI";
import { AutocompleteUI } from "@/shared/ui/autoCompleteUI";
import { SubmitButtons } from "@/shared/ui/submitButtons";
import { DatePickerUI } from "@/shared/ui/datePicker";
import { TextFieldUI } from "@/shared/ui/textFieldUI";
import { TimePickerUI } from "@/shared/ui/timePickerUI";
import { useCustomerActivitiesCtx } from "../context/hooks";

import { AddCustomerActivitySchema, MAX_CONTENT_LENGTH } from "../../schema";
import { IAutoCompleteUIOptions } from "@/shared/ui/autoCompleteUI";
import { ILoadMoreParams } from "@/shared/constants/types";
import {
  ActivityType,
  ActivityTypeLabel,
} from "@/shared/constants/enums/activityType";
import {
  ActivityCallStatus,
  ActivityCallStatusLabel,
} from "@/shared/constants/enums/activityCallStatus";
import {
  ActivityPriorityLevel,
  ActivityPriorityLevelLabel,
} from "@/shared/constants/enums/activityPriorityLevel";

interface EditCustomerActivityProps {
  onClose: () => void;
}

const activityCallStatusOptions = Object.entries(ActivityCallStatus)
  .filter(([, v]) => typeof v === "number")
  .map(([, v]) => ({
    label: ActivityCallStatusLabel[v as ActivityCallStatus],
    value: v as ActivityCallStatus,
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
  const {
    states: {
      customerId,
      employeeId,
      customerActivity,
      selectedCustomerActivity,
    },
    handlers: { getCustomerActivitiesList },
  } = useCustomerActivitiesCtx();
  const {
    control,
    formState: { errors },
    handleSubmit,
    reset,
  } = useForm<IForm>({
    defaultValues: {
      title: customerActivity ? customerActivity.title : "",
      employee: {
        label: selectedCustomerActivity?.employeeFullName ?? "",
        value: employeeId ?? customerActivity?.employeeId ?? 0,
      },
      callStatus:
        customerActivity?.callStatus ?? ActivityCallStatus.NotCompleted,
      priorityLevel:
        customerActivity?.priorityLevel ?? ActivityPriorityLevel.Low,
      completionHour: customerActivity
        ? moment(customerActivity.completionHour, "HH:mm")
        : moment(new Date()),
      reminderHour: customerActivity
        ? moment(customerActivity.reminderHour, "HH:mm")
        : moment(new Date()),
      activityType: customerActivity?.type ?? ActivityType.Call,
      supportContract: {
        label: selectedCustomerActivity?.contractSupport.contractName ?? "",
        value: customerActivity?.contractSupportId ?? 0,
      },
      scheduledAt: customerActivity
        ? convertISOToDayValue(customerActivity.scheduledAt)
        : null,
      completionTime: customerActivity
        ? convertISOToDayValue(customerActivity.completionTime)
        : null,
      reminderDate: customerActivity
        ? convertISOToDayValue(customerActivity.reminderDate)
        : null,
      description: customerActivity?.description ?? "",
    },
    resolver: zodResolver(AddCustomerActivitySchema),
  });

  const [supportContractOptions, setSupportContractOptions] = useState<
    IAutoCompleteUIOptions<string, number, never, string | null>[]
  >([]);
  const [employeeOptions, setٍEmployeeOptions] = useState<
    IAutoCompleteUIOptions<string, number>[]
  >([]);

  const loadEmployeeOptions = async (
    params: ILoadMoreParams,
    signal?: AbortSignal
  ) => {
    if (employeeId) return;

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

  const handleClose = () => {
    reset();
    onClose();
  };

  const { isPending, onSubmit } = useAbortableCall(
    async (values: IForm, { signal }) => {
      if (!values.scheduledAt || !customerActivity) return;

      const scheduleDateObj = values.scheduledAt;
      const completionDateObj = values.scheduledAt;
      const reminderDateObj = values.scheduledAt;

      const scheduledAt = moment(
        `${scheduleDateObj.year}/${scheduleDateObj.month}/${scheduleDateObj.day}`,
        "jYYYY/jMM/jDD"
      ).toISOString();
      const completionTime = moment(
        `${completionDateObj.year}/${completionDateObj.month}/${completionDateObj.day}`,
        "jYYYY/jMM/jDD"
      ).toISOString();
      const reminderDate = moment(
        `${reminderDateObj.year}/${reminderDateObj.month}/${reminderDateObj.day}`,
        "jYYYY/jMM/jDD"
      ).toISOString();
      const supportContract = values.supportContract;

      const { message } = await editCustomerActivity(
        {
          id: customerActivity.id,
          title: values.title,
          employeeId: values.employee.value,
          callStatus: values.callStatus,
          completionHour: timeToQueryString(values.completionHour, false),
          completionTime,
          priorityLevel: values.priorityLevel,
          reminderDate,
          reminderHour: timeToQueryString(values.reminderHour, false),
          scheduledAt,
          type: values.activityType,
          contractSupportId: supportContract
            ? supportContract.value
            : undefined,
          description: values.description,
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
    (error) => console.error("ERROR_IN_ADDING_CUSTOMER_FORM", error)
  );

  return (
    <DialogUI
      open
      title={`ویرایش فعالیت ${selectedCustomerActivity?.customerFullName}`}
      onClose={handleClose}
      contentClassName="!pb-12 !pt-4"
      fullScreen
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
              <TextFieldUI {...field} disabled={isPending} label="عنوان" />
            )}
          />
        </div>
        {!employeeId && (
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
        )}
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
              />
            )}
          />
        </div>
        <div className="!space-y-1">
          <FormField
            control={control}
            name="callStatus"
            errors={errors}
            renderField={(field) => (
              <AutocompleteUI
                {...field}
                disabled={isPending}
                label="وضعیت تماس"
                selectOption={activityCallStatusOptions}
                value={
                  activityCallStatusOptions.find(
                    (o) => o.value === field.value
                  ) || null
                }
                onChange={(o) => field.onChange(o ? o.value : null)}
              />
            )}
          />
        </div>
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
            name="scheduledAt"
            errors={errors}
            renderField={(field) => (
              <DatePickerUI
                {...field}
                fullWidth
                disabled={isPending}
                label="تاریخ انجام"
                mode="single"
                minimummDate={today}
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
                label="تاریخ اتمام"
                mode="single"
                minimummDate={today}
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
              <TimePickerUI
                {...field}
                fullWidth
                disabled={isPending}
                label="تاریخ اتمام"
                required
              />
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
              <TimePickerUI
                {...field}
                fullWidth
                disabled={isPending}
                label="تاریخ اتمام"
                required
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
