import moment from "jalali-moment";
import { useState, useEffect, useCallback } from "react";
import { z } from "zod";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { editCustomerActivity } from "@/shared/modules/customerActivities/services";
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
import {
  AddCustomerActivitySchema,
  MAX_CONTENT_LENGTH,
} from "@/shared/modules/customerActivities/schema";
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
import { getCustomerActivityById } from "@/shared/modules/customers/pages/details/components/customerActivitiesCustom/services";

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

const getEmployeeAutocompleteValue = (
  value?: { name: string; id: number } | null,
) => (value ? { label: value.name, value: value.id } : null);

type IForm = z.infer<typeof AddCustomerActivitySchema>;

export const EditCustomerActivity = ({
  onClose,
}: EditCustomerActivityProps) => {
  const timeOptions = getHalfHourlyTimeOptions();

  const [data, setData] = useState<any>();

  const [supportContractOptions, setSupportContractOptions] = useState<
    IAutoCompleteUIOptions<string, number, never, string | null>[]
  >([]);

  const [employeeOrGroupOptions, setEmployeeOrGroupOptions] = useState<
    IAutoCompleteUIOptions<string, number>[]
  >([]);

  const {
    states: { type, selectedCustomerActivity },
    handlers: { getCustomerActivitiesList },
    onActivityChange,
  } = useCustomerActivitiesCtx();

  const fetchData = async () => {
    try {
      const activityId = selectedCustomerActivity?.id;

      if (!activityId) return;

      const response = await getCustomerActivityById(activityId);
      setData(response?.data ?? response);
    } catch (error) {
      console.log(error);
    }
  };

  const {
    control,
    formState: { errors },
    handleSubmit,
    reset,
    setValue,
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
    reset({
      title: data?.title ?? "",
      employee: data?.employee
        ? {
            name: data.employee.name ?? "",
            id: data.employee.id ?? 0,
          }
        : {
            name: "",
            id: 0,
          },
      activityStatus:
        typeof data?.activityStatus === "object"
          ? (data.activityStatus.key ?? ActivityStatus.Open)
          : (data?.activityStatus ?? ActivityStatus.Open),
      priorityLevel:
        typeof data?.priorityLevel === "object"
          ? (data.priorityLevel.key ?? ActivityPriorityLevel.Medium)
          : (data?.priorityLevel ?? ActivityPriorityLevel.Medium),
      completionHour: data?.completionHour
        ? moment(data.completionHour, ["HH:mm:ss", "HH:mm"]).format("HH:mm")
        : "",
      reminderHour: data?.reminderHour
        ? moment(data.reminderHour, ["HH:mm:ss", "HH:mm"]).format("HH:mm")
        : "",
      activityType:
        typeof data?.activityType === "object"
          ? (data.activityType.key ?? ActivityType.Call)
          : (data?.activityType ?? ActivityType.Call),
      supportContract: data?.contractSupport
        ? {
            label: data.contractSupport.contractName,
            value: data.contractSupport.contractSupportId,
          }
        : undefined,
      completionTime: data?.completionTime
        ? convertISOToDayValue(data.completionTime)
        : null,
      reminderDate: data?.reminderDate
        ? convertISOToDayValue(data.reminderDate)
        : null,
      description: data?.description ?? "",
    });
  }, [reset, data]);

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

  const loadSupportContractOptions = useCallback(
    async (params: ILoadMoreParams, signal?: AbortSignal) => {
      const { data } = await getSupportContractSelectList(
        {
          Q: params.searchedValue,
          CustomerId: 0,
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
    [setValue],
  );

  const handleClose = () => {
    reset();
    onClose();
  };

  const { isPending, onSubmit } = useAbortableCall(
    async (values: IForm, { signal }) => {
      const activityId = selectedCustomerActivity?.id;

      if (!values.completionTime || !activityId) return;

      const completionDateObj = values.completionTime;
      const completionTime = moment(
        `${completionDateObj.year}/${completionDateObj.month}/${completionDateObj.day}`,
        "jYYYY/jMM/jDD",
      ).format("YYYY-MM-DD");

      const reminderDateObj = values.reminderDate;
      let reminderDate: string | undefined = undefined;
      if (reminderDateObj) {
        reminderDate = moment(
          `${reminderDateObj.year}/${reminderDateObj.month}/${reminderDateObj.day}`,
          "jYYYY/jMM/jDD",
        ).format("YYYY-MM-DD");
      }

      const supportContract = values.supportContract;
      const selectedEmployeeId = values.employee?.id;
      let employeeIdVal: number | undefined = undefined;

      if (selectedEmployeeId && selectedEmployeeId > 0) {
        employeeIdVal = selectedEmployeeId;
      }

      const { data } = await editCustomerActivity(
        {
          id: activityId,
          title: values.title,
          employeeId: employeeIdVal || undefined,
          groupId: undefined,
          activityStatus: values.activityStatus,
          completionHour: String(values.completionHour),
          completionTime,
          priorityLevel: values.priorityLevel,
          reminderDate,
          reminderHour: values.reminderHour
            ? String(values.reminderHour)
            : undefined,
          type: values.activityType,
          contractSupportId: supportContract?.value ?? undefined,
          description: values.description ?? undefined,
        },
        activityId,
        { signal },
      );
      return data;
    },
    (data) => {
      if (data) toast.success(data);
      getCustomerActivitiesList({});

      if (onActivityChange) {
        onActivityChange();
      }

      handleClose();
    },
    (error) => console.error("ERROR_IN_EDITING_CUSTOMER_FORM", error),
  );

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    fetchData();
  }, []);

  return (
    <DialogUI
      open
      title={`ویرایش فعالیت`}
      onClose={handleClose}
      contentClassName="!pb-4 !pt-4"
      maxWidth="md"
    >
      <form
        onSubmit={handleSubmit(onSubmit)}
        className="grid grid-cols-1 sm:grid-cols-2 gap-4 min-h-[500px] sm:min-h-[400px]"
      >
        {/* activityType */}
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

        {/* title */}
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

        {/* priorityLevel */}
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

        {/* employee */}
        <div className="col-span-2 sm:col-span-1">
          <FormField
            control={control}
            name="employee"
            errors={errors}
            renderField={(field) => (
              <AutocompleteUI
                {...field}
                disabled={isPending}
                label="کارمند"
                selectOption={employeeOrGroupOptions}
                value={getEmployeeAutocompleteValue(field.value)}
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

        {/* completionTime */}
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

        {/* completionHour */}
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

        {/* reminderDate */}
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

        {/* reminderHour */}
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
        <div className="col-span-2">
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
                label="توضیحات"
                multiline
                minRows={3}
                maxContextLength={MAX_CONTENT_LENGTH}
              />
            )}
          />
        </div>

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
