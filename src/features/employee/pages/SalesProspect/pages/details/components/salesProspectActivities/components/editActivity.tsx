import { AddSalesProspectActivitiesSchema } from "../schema";
import {
  addSalesProspectActivity,
  getActivityStatus,
} from "@/features/admin/pages/SalesProspect/services";
import { ILoadMoreParams } from "@/shared/constants/types";
import { getEmployeeSelectList } from "@/shared/services";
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
import moment from "jalali-moment";
import { useEffect, useState } from "react";
import { useParams } from "react-router-dom";
import z from "zod";
import { useSalesProspectActivitiesCtx } from "../context/hooks";
import { useForm, type Resolver } from "react-hook-form";
import { useAppSelector } from "@/app/store/hooks/useAppSelector";
import { MenuItem, Select } from "@mui/material";
import { getHalfHourlyTimeOptions } from "@/shared/lib/helper/generateTimeSpliting";

type IForm = z.infer<typeof AddSalesProspectActivitiesSchema>;

export default function EditActivity() {
  const {
    actions: { setActions },
  } = useSalesProspectActivitiesCtx();

  const [employeeOptions, setEmployeeOptions] = useState<
    IAutoCompleteUIOptions<string, number>[]
  >([]);

  const [employees, setEmployees] = useState<
    IAutoCompleteUIOptions<string, number>[]
  >([]);
  const [activityStatusOptions, setActivityStatusOptions] = useState<
    IAutoCompleteUIOptions<string, number>[]
  >([]);

  const { salesProspectId } = useParams<{ salesProspectId: string }>();
  const today = utils("fa").getToday();
  const timeOptions = getHalfHourlyTimeOptions();
  const { userInfo } = useAppSelector((s) => s.user);

  const loadEmployeeOptions = async (
    params: ILoadMoreParams,
    signal?: AbortSignal,
  ) => {
    const { data } = await getEmployeeSelectList(
      {
        Q: params.searchedValue,
        PageNumber: params.PageNumber,
        PageSize: params.PageSize,
      },
      { signal },
    );
    if (!data) return;

    const newOptions = data.list.map((u) => ({
      label: u.employeeName,
      value: u.employeeId,
    }));

    setEmployeeOptions((prev) =>
      params.PageNumber === 1 ? [...newOptions] : [...prev, ...newOptions],
    );

    return data;
  };
  const loadActivityStatusOptions = async (
    params: ILoadMoreParams,
    signal?: AbortSignal,
  ) => {
    const { data } = await getActivityStatus(
      {
        Q: params.searchedValue,
        PageNumber: params.PageNumber,
        PageSize: params.PageSize,
      },
      { signal },
    );

    if (!data) return;

    const newOptions = data.map((u) => ({
      label: u.label,
      value: u.key,
    }));

    setActivityStatusOptions((prev) =>
      params.PageNumber === 1 ? [...newOptions] : [...prev, ...newOptions],
    );

    return data;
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
      activityType: undefined,
      activityStatus: undefined,
      priorityLevel: undefined,
      completionTime: undefined,
      completionHour: "",
      reminderDate: undefined,
      reminderHour: "",
      description: "",
      employeeId: undefined,
      reminderSent: true,
    },
    resolver: zodResolver(AddSalesProspectActivitiesSchema) as Resolver<IForm>,
  });

  const onSubmit = async (values: IForm) => {
    if (!salesProspectId) {
      toast.error("شناسه سرنخ یافت نشد");
      return;
    }

    const toIsoDateTime = (date: any, time?: string) => {
      if (!date || !time) return undefined;

      const [hour, minute] = time.split(":").map(Number);
      const parsedDate = moment.from(
        `${date.year}/${date.month}/${date.day}`,
        "fa",
        "YYYY/MM/DD",
      );

      if (!parsedDate.isValid()) return undefined;

      parsedDate.hour(hour).minute(minute).second(0).millisecond(0);
      return parsedDate.toISOString();
    };

    try {
      const response = await addSalesProspectActivity(Number(salesProspectId), {
        title: values.title,
        activityType: values.activityType,
        priorityLevel: values.priorityLevel,
        completionTime: values.completionTime
          ? toIsoDateTime(values.completionTime, values.completionHour)
          : undefined,
        completionHour: values.completionHour,
        reminderDate: values.reminderDate
          ? toIsoDateTime(values.reminderDate, values.reminderHour)
          : undefined,
        reminderHour: values.reminderHour,
        description: values.description,
        employeeId: values.employeeId,
        reminderSent: true,
      });

      if (response?.message) {
        toast.success(response.message);
      } else {
        toast.success("فعالیت با موفقیت ثبت شد");
      }

      reset();
      setActions((prev) => ({ ...prev, add: false }));
    } catch (error) {
      console.error("ERROR_IN_ADDING_SALES_PROSPECT_ACTIVITY", error);
      toast.error("ثبت فعالیت با خطا مواجه شد");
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

  return (
    <DialogUI
      open
      title="ویرایش فعالیت"
      onClose={() => {
        setActions((prev) => ({ ...prev, add: false }));
        reset();
      }}
    >
      <form onSubmit={handleSubmit(onSubmit)} className="flex flex-col gap-2">
        {/* title */}
        <div className="space-y-1!">
          <FormField
            control={control}
            name="title"
            errors={errors}
            renderField={(field) => (
              <TextFieldUI {...field} label="عنوان" required />
            )}
          />
        </div>

        {/* activityType */}
        <div className="space-y-1!">
          <FormField
            control={control}
            name="activityType"
            errors={errors}
            renderField={(field) => (
              <AutocompleteUI
                {...field}
                label="نوع فعالیت"
                selectOption={activityStatusOptions}
                onLoadMore={loadActivityStatusOptions}
              />
            )}
          />
        </div>

        {/* priorityLevel */}
        <div className="space-y-1!">
          <FormField
            control={control}
            name="priorityLevel"
            errors={errors}
            renderField={(field) => (
              <AutocompleteUI
                {...field}
                label="سطح اولویت"
                selectOption={activityStatusOptions}
                onLoadMore={loadActivityStatusOptions}
              />
            )}
          />
        </div>

        {/* employee */}
        <div className="space-y-1!">
          <FormField
            control={control}
            name="employeeId"
            errors={errors}
            renderField={(field) => (
              <AutocompleteUI
                {...field}
                fullWidth
                label="کارمند"
                selectOption={employeeOptions}
                onLoadMore={loadEmployeeOptions}
              />
            )}
          />
        </div>

        {/* completionTime */}
        <div className="space-y-1">
          <FormField
            control={control}
            name="completionTime"
            errors={errors}
            renderField={(field) => (
              <DatePickerUI
                fullWidth
                label="تاریخ تکمیل"
                mode="single"
                minimummDate={today}
                required
                onChange={(date) => field.onChange(date as any)}
                value={field.value as any}
              />
            )}
          />
        </div>

        {/* completionHour */}
        <div className="w-full flex gap-2">
          <div className="w-full">
            <FormField
              control={control}
              name="completionTime"
              errors={errors}
              renderField={(field) => (
                <DatePickerUI
                  fullWidth
                  label="تاریخ انجام"
                  mode="single"
                  minimummDate={today}
                  required
                  onChange={(date) => field.onChange(date as any)}
                  value={field.value as any}
                />
              )}
            />
          </div>

          <div className="w-full">
            <FormField
              control={control}
              name="completionHour"
              errors={errors}
              renderField={(field) => (
                <Select
                  {...field}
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
        </div>

        {/* reminderDate */}
        <div className="w-full flex gap-2">
          <div className="w-full">
            <FormField
              control={control}
              name="reminderDate"
              errors={errors}
              renderField={(field) => (
                <DatePickerUI
                  fullWidth
                  label="تاریخ یادآوری"
                  mode="single"
                  minimummDate={today}
                  onChange={(date) => field.onChange(date as any)}
                  value={field.value as any}
                />
              )}
            />
          </div>

          <div className="w-full">
            <FormField
              control={control}
              name="reminderHour"
              errors={errors}
              renderField={(field) => (
                <Select
                  {...field}
                  fullWidth
                  size="small"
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
        </div>

        {/* description */}
        <div className="space-y-1!">
          <FormField
            control={control}
            name="description"
            errors={errors}
            renderField={(field) => (
              <TextFieldUI {...field} label="توضیحات" multiline minRows={3} />
            )}
          />
        </div>

        {/* activityTitle */}
        {/* <div className="space-y-1!">
          <FormField
            control={control}
            name="activityTitle"
            errors={errors}
            renderField={(field) => (
              <TextFieldUI {...field} label="عنوان فعالیت" type="number" />
            )}
          />
        </div> */}

        <SubmitButtons
          onCancel={() => {
            setActions((prev) => ({ ...prev, add: false }));
            reset();
          }}
        />
      </form>
    </DialogUI>
  );
}
