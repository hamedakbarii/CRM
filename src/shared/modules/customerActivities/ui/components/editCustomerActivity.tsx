import moment from "jalali-moment";
import { useState, useEffect, useCallback } from "react";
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
import { ActivityStatus } from "@/shared/constants/enums/activityStatus";
import {
  ActivityPriorityLevel,
  ActivityPriorityLevelLabel,
} from "@/shared/constants/enums/activityPriorityLevel";
import { getHalfHourlyTimeOptions } from "@/shared/lib/helper/generateTimeSpliting";
import { Checkbox, MenuItem, Select } from "@mui/material";
import { useAppSelector } from "@/app/store/hooks/useAppSelector";
import { getCustomers } from "@/shared/modules/customers/services";

interface EditCustomerActivityProps {
  employeeId?: number;
  onClose: () => void;
}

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
  employeeId,
}: EditCustomerActivityProps) => {
  const timeOptions = getHalfHourlyTimeOptions();
  const [customerOptions, setCustomerOptions] = useState<
    { label: string; value: number }[]
  >([]);
  const { userInfo } = useAppSelector((s) => s.user);
  const {
    states: { type, customerActivity, selectedCustomerActivity },
    handlers: { getCustomerActivitiesList },
    onActivityChange,
  } = useCustomerActivitiesCtx();

  const [selectedCustomerId, setSelectedCustomerId] = useState<
    number | undefined
  >(undefined);

  const {
    control,
    formState: { errors },
    handleSubmit,
    reset,
    setValue,
    watch,
  } = useForm<IForm>({
    defaultValues: {
      title: "",
      employee: {
        name: "",
        id: 0,
      },
      activityStatus: ActivityStatus.Open,
      priorityLevel: ActivityPriorityLevel.Medium,
      completionHour: moment(new Date()).format("HH:mm"),
      reminderHour: "",
      activityType: ActivityType.Call,
      supportContract: undefined,
      completionTime: null,
      reminderDate: null,
      description: "",
      customer: undefined,
    },
    resolver: zodResolver(AddCustomerActivitySchema),
  });

  useEffect(() => {
    if (
      customerActivity &&
      (customerActivity.employeeId || customerActivity.groupId || employeeId)
    ) {
      let employeeOrGroupValue = { name: "", id: 0 };

      if (customerActivity.employeeId && selectedCustomerActivity) {
        employeeOrGroupValue = {
          name: selectedCustomerActivity?.employeeFullName ?? "",
          id: customerActivity.employeeId,
        };
      } else if (employeeId) {
        employeeOrGroupValue = {
          name: userInfo?.name ?? "کارمند",
          id: employeeId,
        };
      } else if (customerActivity.groupId) {
        employeeOrGroupValue = {
          name: customerActivity.groupName ?? "",
          id: -customerActivity.groupId,
        };
      }

      reset({
        title: customerActivity.title ?? "",
        employee: employeeOrGroupValue,
        activityStatus: customerActivity.activityStatus ?? ActivityStatus.Open,
        priorityLevel:
          customerActivity.priorityLevel ?? ActivityPriorityLevel.Medium,
        completionHour: customerActivity.completionHour
          ? moment(customerActivity.completionHour, "HH:mm").format("HH:mm")
          : "",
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
      });

      if (customerActivity.customerId) {
        setSelectedCustomerId(customerActivity.customerId);
      }
    }
  }, [customerActivity, selectedCustomerActivity, reset, employeeId, userInfo]);

  const [supportContractOptions, setSupportContractOptions] = useState<
    IAutoCompleteUIOptions<string, number, never, string | null>[]
  >([]);

  const [employeeOrGroupOptions, setEmployeeOrGroupOptions] = useState<
    IAutoCompleteUIOptions<string, number>[]
  >([]);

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

  // تابع بارگذاری قراردادها با استفاده از selectedCustomerId
  const loadSupportContractOptions = useCallback(
    async (params: ILoadMoreParams, signal?: AbortSignal) => {
      if (!selectedCustomerId) {
        return {
          list: [],
          pagination: {
            totalCount: 0,
            pageNumber: params.PageNumber || 1,
            pageSize: params.PageSize || 10,
            totalPages: 1,
          },
        };
      }

      const { data } = await getSupportContractSelectList(
        {
          Q: params.searchedValue,
          CustomerId: selectedCustomerId,
          PageNumber: params.PageNumber,
          PageSize: params.PageSize,
        },
        { signal },
      );

      if (!data) {
        return {
          list: [],
          pagination: {
            totalCount: 0,
            pageNumber: params.PageNumber || 1,
            pageSize: params.PageSize || 10,
            totalPages: 1,
          },
        };
      }

      // انتخاب خودکار اگر فقط یک قرارداد وجود دارد
      if (data.list.length === 1 && params.PageNumber === 1) {
        setValue("supportContract", {
          label: data.list[0].contractName,
          value: data.list[0].contractSupportId,
        });
      }

      const newOptions = data.list.map((d) => ({
        label: `${d.contractName}`,
        value: d.contractSupportId,
      }));

      setSupportContractOptions((prev) =>
        params.PageNumber === 1 ? [...newOptions] : [...prev, ...newOptions],
      );

      return {
        list: data.list,
        pagination: data.pagination || {
          totalCount: 0,
          pageNumber: params.PageNumber || 1,
          pageSize: params.PageSize || 10,
          totalPages: 1,
        },
      };
    },
    [selectedCustomerId, setValue],
  );

  const handleClose = () => {
    reset();
    onClose();
  };

  const { isPending, onSubmit } = useAbortableCall(
    async (values: IForm, { signal }) => {
      if (!values.completionTime || !customerActivity) return;

      const completionDateObj = values.completionTime;
      const completionTime = moment(
        `${completionDateObj.year}/${completionDateObj.month}/${completionDateObj.day}`,
        "jYYYY/jMM/jDD",
      )
        .hour(12)
        .minute(0)
        .second(0)
        .toISOString();

      const reminderDateObj = values.reminderDate;
      let reminderDate: string | undefined = undefined;
      if (reminderDateObj) {
        reminderDate = moment(
          `${reminderDateObj.year}/${reminderDateObj.month}/${reminderDateObj.day}`,
          "jYYYY/jMM/jDD",
        )
          .hour(12)
          .minute(0)
          .second(0)
          .toISOString();
      }

      const supportContract = values.supportContract;
      if (!supportContract) {
        toast.error("لطفا قرارداد پشتیبانی را انتخاب کنید .");
        return;
      }
      const selectedValue = values.employee.id;
      let employeeIdVal: number | undefined = undefined;
      let groupId: number | undefined = undefined;

      if (selectedValue > 0) {
        employeeIdVal = selectedValue;
      } else if (selectedValue < 0) {
        groupId = -selectedValue;
      }

      const { message } = await editCustomerActivity(
        {
          id: customerActivity.customerActivityId,
          title: values.title,
          employeeId: employeeIdVal || undefined,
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
        { signal },
      );
      return message;
    },
    (message) => {
      if (message) toast.success(message);
      getCustomerActivitiesList({});

      // فراخوانی callback برای ریفرش جداول مجاور
      if (onActivityChange) {
        onActivityChange();
      }

      handleClose();
    },
    (error) => console.error("ERROR_IN_EDITING_CUSTOMER_FORM", error),
  );

  const loadCustomersOptions = async (
    params: ILoadMoreParams,
    signal?: AbortSignal,
  ) => {
    const { data } = await getCustomers(
      {
        Q: params.searchedValue,
        PageNumber: params.PageNumber,
        PageSize: params.PageSize,
      },
      { signal },
    );

    if (!data) {
      return {
        list: [],
        pagination: {
          totalCount: 0,
          pageNumber: params.PageNumber || 1,
          pageSize: params.PageSize || 10,
          totalPages: 1,
        },
      };
    }

    const newCustomerOptions = data.list.map((d) => ({
      label: d.displayName,
      value: d.customerId,
    }));

    setCustomerOptions((prev) =>
      params.PageNumber === 1
        ? [...newCustomerOptions]
        : [...prev, ...newCustomerOptions],
    );

    return {
      list: data.list,
      pagination: data.pagination || {
        totalCount: 0,
        pageNumber: params.PageNumber || 1,
        pageSize: params.PageSize || 10,
        totalPages: 1,
      },
    };
  };

  const watchedCustomer = watch("customer");

  useEffect(() => {
    if (watchedCustomer && watchedCustomer.value) {
      const customerIdValue = watchedCustomer.value;
      if (customerIdValue !== selectedCustomerId) {
        setSelectedCustomerId(customerIdValue);
        setSupportContractOptions([]);
        setValue("supportContract", null);
      }
    }
  }, [watchedCustomer, selectedCustomerId, setValue]);

  // بارگذاری مجدد قراردادها وقتی selectedCustomerId تغییر می‌کند
  useEffect(() => {
    if (selectedCustomerId) {
      loadSupportContractOptions({
        searchedValue: "",
        PageNumber: 1,
        PageSize: 10,
      });
    }
  }, [selectedCustomerId, loadSupportContractOptions]);

  return (
    <DialogUI
      open
      title={`ویرایش فعالیت ${customerActivity?.title}`}
      onClose={handleClose}
      contentClassName="!pb-4 !pt-4"
      maxWidth="md"
    >
      <form
        onSubmit={handleSubmit(onSubmit)}
        className="grid grid-cols-1 sm:grid-cols-2 gap-4 min-h-[500px] sm:min-h-[400px]"
      >
        <div className="col-span-2 sm:col-span-1">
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
        {/* ردیف اول: عنوان و نوع فعالیت */}
        <div className="col-span-2 sm:col-span-1">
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

        {/* ردیف دوم: سطح اولویت و کارمند/گروه */}
        <div className="col-span-2 sm:col-span-1">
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
            name="employee"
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

        {/* ردیف سوم: تاریخ انجام و ساعت انجام */}
        <div className="col-span-2 sm:col-span-1">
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

        <div className="col-span-2 sm:col-span-1">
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

        {/* ردیف چهارم: تاریخ یادآوری و ساعت یادآوری */}
        <div className="col-span-2 sm:col-span-1">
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

        <div className="col-span-2 sm:col-span-1">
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

        {/* ردیف پنجم: انتخاب مشتری و قرارداد پشتیبانی */}
        <div className="col-span-2 sm:col-span-1">
          <FormField
            control={control}
            name="customer"
            errors={errors}
            renderField={(field) => (
              <AutocompleteUI
                {...field}
                disabled={isPending}
                value={
                  field.value ?? {
                    value: selectedCustomerActivity?.customerId,
                    label:
                      selectedCustomerActivity?.contractSupport?.customerName,
                  }
                }
                label="انتخاب مشتری"
                selectOption={customerOptions}
                onLoadMore={loadCustomersOptions}
              />
            )}
          />
        </div>

        <div className="col-span-2 sm:col-span-1">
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

        {/* ردیف ششم: توضیحات (تمام عرض) */}
        <div className="col-span-2">
          <FormField
            control={control}
            name="description"
            errors={errors}
            renderField={(field) => (
              <TextAreaUI
                {...field}
                disabled={isPending}
                fullWidth
                label="توضیحات"
                multiline
                minRows={3}
                maxContextLength={MAX_CONTENT_LENGTH}
              />
            )}
          />
        </div>

        {/* ردیف هفتم: وضعیت انجام (فقط در صورت عدم وجود type از props) */}
        {type === undefined && (
          <div className="flex items-center col-span-2">
            <FormField
              control={control}
              name="activityStatus"
              errors={errors}
              renderField={({ value, onChange }) => (
                <div className="flex items-center gap-1">
                  <Checkbox
                    checked={value === ActivityStatus.Close}
                    onChange={(e) => {
                      onChange(
                        e.target.checked
                          ? ActivityStatus.Close
                          : ActivityStatus.Open,
                      );
                    }}
                    disabled={isPending}
                    color="secondary"
                  />
                  <span className="text-sm text-gray-700">انجام شده</span>
                </div>
              )}
            />
          </div>
        )}

        {/* ردیف هشتم: دکمه‌های submit */}
        <div className="col-span-2">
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
