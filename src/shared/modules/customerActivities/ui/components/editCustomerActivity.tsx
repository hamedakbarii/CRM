import moment from "jalali-moment";
import { useState } from "react";
import { z } from "zod";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";

import { editCustomerActivity } from "../../services";
import { useAbortableCall } from "@/shared/hooks/useAbortableCall";
import { getSupportContractSelectList } from "@/shared/services";
import { getEmployees } from "@/features/admin/pages/employees/services";
import { convertISOToDayValue } from "@/shared/lib/helper/dateTimeHelper";
import { utils } from "@hassanmojab/react-modern-calendar-datepicker";

import toast from "@/shared/ui/toast";
import { DialogUI } from "@/shared/ui/dialogUI";
import { FormField } from "@/shared/ui/formField";
import { TextAreaUI } from "@/shared/ui/textAreaUI";
import { AutocompleteCustom } from "@/shared/ui/autoCompleteUI";
import { SubmitButtons } from "@/shared/ui/submitButtons";
import { DatePickerUI } from "@/shared/ui/datePickerUI";

import { useCustomerActivitiesCtx } from "../context/hooks";

import { AddCustomerActivitySchema, MAX_CONTENT_LENGTH } from "../../schema";
import { ICustomAutoCompleteOptions } from "@/shared/ui/autoCompleteUI";
import { ILoadMoreParams } from "@/shared/constants/types";
import {
  ActivityRecurrence,
  ActivityRecurrenceLabel,
} from "@/shared/constants/enums/activityRecurrence";
import {
  ActivityType,
  ActivityTypeLabel,
} from "@/shared/constants/enums/activityType";

interface EditCustomerActivityProps {
  onClose: () => void;
}

const activityRecurrenceOptions = Object.entries(ActivityRecurrence)
  .filter(([, v]) => typeof v === "number")
  .map(([, v]) => ({
    label: ActivityRecurrenceLabel[v as ActivityRecurrence],
    value: v as ActivityRecurrence,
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
      employee: {
        label: selectedCustomerActivity?.employeeFullName ?? "",
        value: employeeId ?? customerActivity?.employeeId,
      },
      activityRecurrence:
        customerActivity?.recurrence ?? ActivityRecurrence.Daily,
      activityType: customerActivity?.type ?? ActivityType.Call,
      supportContract: {
        label: selectedCustomerActivity?.contractSupport.contractName ?? "",
        value: customerActivity?.contractSupportId ?? 0,
      },
      scheduledAt: customerActivity
        ? convertISOToDayValue(customerActivity.scheduledAt)
        : null,
      description: customerActivity?.description ?? "",
    },
    resolver: zodResolver(AddCustomerActivitySchema),
  });

  const [supportContractOptions, setSupportContractOptions] = useState<
    ICustomAutoCompleteOptions<string, number, never, string | null>[]
  >([]);
  const [employeeOptions, setٍEmployeeOptions] = useState<
    ICustomAutoCompleteOptions<string, number>[]
  >([]);

  const loadEmployeeOptions = async (
    params: ILoadMoreParams,
    signal?: AbortSignal
  ) => {
    if (employeeId) return;

    // TODO: Use the selectList
    const { data } = await getEmployees(
      {
        Name: params.searchedValue,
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

      const date = values.scheduledAt;

      const scheduledAt = moment(
        `${date.year}/${date.month}/${date.day}`,
        "jYYYY/jMM/jDD"
      ).toISOString();
      const supportContract = values.supportContract;

      const { message } = await editCustomerActivity(
        {
          id: customerActivity.id,
          employeeId: values.employee.value,
          recurrence: values.activityRecurrence,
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
      title={`ویرایش پیغام ${selectedCustomerActivity?.customerFullName}`}
      onClose={handleClose}
      contentClassName="!pb-12 !pt-4"
    >
      <form
        onSubmit={handleSubmit(onSubmit)}
        className="grid grid-cols-1 sm:grid-cols-2 gap-3"
      >
        {!employeeId && (
          <div className="!space-y-1">
            <FormField
              control={control}
              name="employee"
              errors={errors}
              renderField={(field) => (
                <AutocompleteCustom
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
              <AutocompleteCustom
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
            name="activityRecurrence"
            errors={errors}
            renderField={(field) => (
              <AutocompleteCustom
                {...field}
                disabled={isPending}
                label="تکرار فعالیت"
                selectOption={activityRecurrenceOptions}
                value={
                  activityRecurrenceOptions.find(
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
              <AutocompleteCustom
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
