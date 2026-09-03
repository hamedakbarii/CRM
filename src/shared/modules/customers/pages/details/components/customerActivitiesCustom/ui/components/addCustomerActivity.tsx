import moment from "jalali-moment";
import { useEffect, useState } from "react";
import { z } from "zod";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useAbortableCall } from "@/shared/hooks/useAbortableCall";
import {
  getEmployeeSelectList,
  getGroupSelectList,
  // getCustomersSelectList,
} from "@/shared/services";
import toast from "@/shared/ui/toast";
import { DialogUI } from "@/shared/ui/dialogUI";
import { FormField } from "@/shared/ui/formField";
import { TextAreaUI } from "@/shared/ui/textAreaUI";
import { AutocompleteUI } from "@/shared/ui/autoCompleteUI";
import { SubmitButtons } from "@/shared/ui/submitButtons";
import { DatePickerUI } from "@/shared/ui/datePicker";
import { TextFieldUI } from "@/shared/ui/textFieldUI";
import { MenuItem, Select } from "@mui/material";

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
import { getCustomers } from "@/shared/modules/customers/services";
import { createCustomerActivity } from "@/shared/modules/customerActivities/services";
import {
  AddCustomerActivitySchema,
  MAX_CONTENT_LENGTH,
} from "@/shared/modules/customerActivities/schema";
import { useAppSelector } from "@/app/store/hooks/useAppSelector";

interface AddCustomerActivityProps {
  employee?: {
    id: number;
    name: string;
  };
  customerId?: number;
  type?: ActivityType;
  status?: ActivityStatus;
  onClose: () => void;
  revalidateFn?: () => void;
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

const minimumCompletionDate = (() => {
  const date = new Date();
  date.setDate(date.getDate() + 7);

  const jDate = moment(date).locale("fa");

  return {
    year: parseInt(jDate.format("jYYYY")),
    month: parseInt(jDate.format("jMM")),
    day: parseInt(jDate.format("jDD")),
  };
})();

type IForm = z.infer<typeof AddCustomerActivitySchema>;

export const AddCustomerActivity = ({
  employee,
  type,
  revalidateFn,
  onClose,
  customerId,
}: AddCustomerActivityProps) => {
  const { userInfo } = useAppSelector((s) => s.user);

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
  const [initialCompletionHours, initialCompletionMinutes] =
    initialCompletionHour.split(":").map(Number);
  initialReminderDate.setHours(
    initialCompletionHours,
    initialCompletionMinutes - 15,
  );
  const initialReminderHour = `${String(
    initialReminderDate.getHours(),
  ).padStart(2, "0")}:${String(initialReminderDate.getMinutes()).padStart(
    2,
    "0",
  )}`;

  const defaultEmployee = userInfo?.employeeId
    ? { name: userInfo.name, id: userInfo.employeeId }
    : employee;

  const {
    control,
    formState: { errors },
    handleSubmit,
    reset,
    watch,
    setValue,
  } = useForm<IForm>({
    defaultValues: {
      title: type
        ? ActivityTypeLabel[type]
        : ActivityTypeLabel[ActivityType.Call],
      employee: defaultEmployee,
      activityStatus: ActivityStatus.Open,
      priorityLevel: ActivityPriorityLevel.Medium,
      activityType: type ?? ActivityType.Call,
      completionHour: initialCompletionHour,
      reminderHour: initialReminderHour,
      completionTime: minimumCompletionDate,
      reminderDate: minimumCompletionDate,
      supportContract: undefined,
      description: null,
      customer: undefined,
    },
    resolver: zodResolver(AddCustomerActivitySchema),
  });

  useEffect(() => {
    if (userInfo?.employeeId) {
      setValue("employee", {
        name: userInfo.name,
        id: userInfo.employeeId,
      });
    }
  }, [userInfo, setValue]);

  // const [supportContractOptions, setSupportContractOptions] = useState<
  //   IAutoCompleteUIOptions<string, number, never, string | null>[]
  // >([]);

  // const [customerOptions, setCustomerOptions] = useState<
  //   IAutoCompleteUIOptions<string, number>[]
  // >([]);

  const [employeeOrGroupOptions, setEmployeeOrGroupOptions] = useState<
    IAutoCompleteUIOptions<string, number>[]
  >([]);

  const [selectedCustomerId, setSelectedCustomerId] = useState<
    number | undefined
  >(customerId);

  useEffect(() => {
    if (customerId) {
      const initializeDefaultCustomer = async () => {
        try {
          const { data } = await getCustomers(
            {
              CustomerId: customerId,
              PageNumber: 1,
              PageSize: 1,
            },
            {},
          );

          if (data?.list && data.list.length > 0) {
            const customer = data.list[0];
            const customerOption = {
              label: customer.displayName,
              value: customer.customerId,
            };
            setValue("customer", customerOption);
            setSelectedCustomerId(customerId);
          }
        } catch (error) {
          console.error("Error fetching default customer:", error);
        }
      };

      initializeDefaultCustomer();
    }
  }, [customerId, setValue]);

  // const loadCustomersOptions = async (
  //   params: ILoadMoreParams,
  //   signal?: AbortSignal,
  // ) => {
  //   const { data } = await getCustomersSelectList(
  //     {
  //       Q: params.searchedValue,
  //       PageNumber: params.PageNumber,
  //       PageSize: params.PageSize,
  //     },
  //     { signal },
  //   );

  //   if (!data) {
  //     return {
  //       list: [],
  //       pagination: {
  //         totalCount: 0,
  //         pageNumber: params.PageNumber || 1,
  //         pageSize: params.PageSize || 10,
  //         totalPages: 1,
  //       },
  //     };
  //   }

  //   const newCustomerOptions = data.list.map((customer) => ({
  //     label: customer.name,
  //     value: customer.id,
  //   }));

  //   setCustomerOptions((prev) =>
  //     params.PageNumber === 1
  //       ? newCustomerOptions
  //       : [...prev, ...newCustomerOptions],
  //   );

  //   return {
  //     list: data.list,
  //     pagination: data.pagination || { totalPages: 1 },
  //   };
  // };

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

  // const loadSupportContractOptions = useCallback(
  //   async (params: ILoadMoreParams, signal?: AbortSignal) => {
  //     // const customerIdForContract = selectedCustomerId ?? customerId;

  //     if (!customerId) {
  //       return {
  //         list: [],
  //         pagination: {
  //           totalCount: 0,
  //           pageNumber: params.PageNumber || 1,
  //           pageSize: params.PageSize || 10,
  //           totalPages: 1,
  //         },
  //       };
  //     }

  //     const { data } = await getSupportContractSelectList(
  //       {
  //         Q: params.searchedValue,
  //         CustomerId: customerId,
  //         PageNumber: params.PageNumber,
  //         PageSize: params.PageSize,
  //       },
  //       { signal },
  //     );

  //     if (!data)
  //       return {
  //         list: [],
  //         pagination: {
  //           totalCount: 0,
  //           pageNumber: params.PageNumber || 1,
  //           pageSize: params.PageSize || 10,
  //           totalPages: 1,
  //         },
  //       };

  //     if (data.list.length === 1) {
  //       setValue("supportContract", {
  //         label: data.list[0].contractName,
  //         value: data.list[0].contractSupportId,
  //       });
  //     }

  //     const newSupportContractOptions = data.list.map((d) => ({
  //       label: `${d.contractName}`,
  //       value: d.contractSupportId,
  //     }));

  //     setSupportContractOptions((prev) =>
  //       params.PageNumber === 1
  //         ? [...newSupportContractOptions]
  //         : [...prev, ...newSupportContractOptions],
  //     );

  //     return {
  //       list: data.list,
  //       pagination: data.pagination || {
  //         totalCount: 0,
  //         pageNumber: params.PageNumber || 1,
  //         pageSize: params.PageSize || 10,
  //         totalPages: 1,
  //       },
  //     };
  //   },
  //   [selectedCustomerId, customerId, setValue],
  // );

  const handleClose = () => {
    reset();
    onClose();
  };

  const { isPending, onSubmit } = useAbortableCall(
    async (values: IForm, { signal }) => {
      console.log("values");
      if (!values.completionTime) return;

      const completionDateObj = values.completionTime;
      const reminderDateObj = values.reminderDate;

      const completionTime = moment(
        `${completionDateObj.year}/${completionDateObj.month}/${completionDateObj.day}`,
        "jYYYY/jMM/jDD",
      ).format("YYYY-MM-DD");

      const reminderDate = reminderDateObj
        ? moment(
            `${reminderDateObj.year}/${reminderDateObj.month}/${reminderDateObj.day}`,
            "jYYYY/jMM/jDD",
          ).format("YYYY-MM-DD")
        : undefined;

      const selectedValue = values.employee.id;
      const selectedCustomerId = values.customer?.value ?? customerId;

      if (!selectedCustomerId) {
        toast.error("لطفا مشتری را انتخاب کنید.");
        return;
      }

      let employeeId: number | undefined = undefined;
      let groupId: number | undefined = undefined;

      if (selectedValue > 0) {
        employeeId = selectedValue;
      } else if (selectedValue < 0) {
        groupId = -selectedValue;
      }

      const { data } = await createCustomerActivity(
        selectedCustomerId,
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
          // contractSupportId: supportContract
          //   ? supportContract.value
          //   : undefined,
          description: values.description ?? undefined,
        },
        {
          signal,
        },
      );

      return data;
    },
    (data) => {
      if (data) toast.success(data);
      if (revalidateFn) revalidateFn();
      handleClose();
    },
    (error) => console.error("ERROR_IN_ADDING_CUSTOMER_FORM", error),
  );

  // eslint-disable-next-line react-hooks/incompatible-library
  const completionHourValue = watch("completionHour");

  useEffect(() => {
    if (completionHourValue) {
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
      const newReminderTime = calculateReminderTime(completionHourValue);
      setValue("reminderHour", newReminderTime);
    }
  }, [completionHourValue, setValue]);

  const watchedActivityType = watch("activityType");
  const watchedTitle = watch("title");

  useEffect(() => {
    const currentTypeLabel = ActivityTypeLabel[watchedActivityType];
    if (!watchedTitle || watchedTitle === "تماس" || watchedTitle === "وظیفه") {
      setValue("title", currentTypeLabel);
    }
  }, [watchedActivityType, watchedTitle, setValue]);

  const watchedCustomerValue = watch("customer");

  useEffect(() => {
    if (watchedCustomerValue && watchedCustomerValue.value) {
      const id =
        typeof watchedCustomerValue.value === "number"
          ? watchedCustomerValue.value
          : parseInt(watchedCustomerValue.value);

      if (id !== selectedCustomerId) {
        setSelectedCustomerId(id);
        // setSupportContractOptions([]);
        setValue("supportContract", null);
      }
    } else if (!customerId) {
      setSelectedCustomerId(undefined);
      // setSupportContractOptions([]);
      setValue("supportContract", null);
    }
  }, [watchedCustomerValue, customerId, selectedCustomerId, setValue]);

  // useEffect(() => {
  //   if (selectedCustomerId) {
  //     loadSupportContractOptions({
  //       searchedValue: "",
  //       PageNumber: 1,
  //       PageSize: 10,
  //     });
  //   }
  // }, [selectedCustomerId, loadSupportContractOptions]);

  return (
    <DialogUI
      open
      title="افزودن فعالیت مشتری"
      onClose={handleClose}
      contentClassName=""
      maxWidth="md"
    >
      <form
        onSubmit={handleSubmit((values) => {
          void onSubmit(values as any);
        })}
        className="grid grid-cols-1 sm:grid-cols-2 gap-3 min-h-[500px] sm:min-h-[400px] "
      >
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
                value={
                  field.value
                    ? { label: field.value.name, value: field.value.id }
                    : null
                }
                onChange={(option) =>
                  field.onChange(
                    option
                      ? { name: option.label, id: option.value as number }
                      : { name: "", id: 0 },
                  )
                }
                onLoadMore={loadEmployeeOrGroupOptions}
                required
              />
            )}
          />
        </div>

        {/* <div className="col-span-2 sm:col-span-1">
          <FormField
            control={control}
            name="customer"
            errors={errors}
            renderField={(field) => (
              <AutocompleteUI
                {...field}
                disabled={isPending}
                value={field.value ?? null}
                label="انتخاب مشتری"
                selectOption={customerOptions}
                onLoadMore={loadCustomersOptions}
                required
              />
            )}
          />
        </div> */}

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

        {/* supportContract */}
        {/* <div className="col-span-2">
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
              />
            )}
          />
        </div> */}

        {/* description */}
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
                label="متن"
                multiline
                minRows={3}
                maxContextLength={MAX_CONTENT_LENGTH}
              />
            )}
          />
        </div>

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
