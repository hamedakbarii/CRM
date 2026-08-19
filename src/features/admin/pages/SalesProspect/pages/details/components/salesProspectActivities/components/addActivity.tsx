import {
  addSalesProspectActivity,
  getActivityTypes,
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
import type { Resolver } from "react-hook-form";
import { useEffect, useState } from "react";
import { useParams } from "react-router-dom";
import z from "zod";
import { useSalesProspectActivitiesCtx } from "../ui/context/hooks";
import { useForm } from "react-hook-form";
import { useAppSelector } from "@/app/store/hooks/useAppSelector";
import { AddSalesProspectActivitiesSchema } from "../schema";
import { MenuItem, Select } from "@mui/material";
import { getHalfHourlyTimeOptions } from "@/shared/lib/helper/generateTimeSpliting";
import { TextAreaUI } from "@/shared/ui/textAreaUI";

type IForm = z.infer<typeof AddSalesProspectActivitiesSchema>;

export default function AddActivity() {
  const {
    actions: { setActions },
  } = useSalesProspectActivitiesCtx();

  const [employeeOptions, setEmployeeOptions] = useState<
    IAutoCompleteUIOptions<string, number>[]
  >([]);
  const [employees, setEmployees] = useState<
    IAutoCompleteUIOptions<string, number>[]
  >([]);
  const [activityTypesOptions, setActivityTypesOptions] = useState<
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
  const loadActivityTypesOptions = async (
    params: ILoadMoreParams,
    signal?: AbortSignal,
  ) => {
    const { data } = await getActivityTypes(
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

    setActivityTypesOptions((prev) =>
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
    // watch,
  } = useForm<IForm>({
    defaultValues: {
      title: "",
      message: "",
      employeeId: undefined,
      endDate: undefined,
      reminderDate: undefined,
      endTime: "",
      reminderTime: "",
      activityType: undefined,
      activityStatus: undefined,
    },
    resolver: zodResolver(AddSalesProspectActivitiesSchema) as Resolver<IForm>,
  });

  const combineDateAndTime = (date: any, time?: string) => {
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

  const onSubmit = async (values: IForm) => {
    if (!salesProspectId) {
      toast.error("شناسه سرنخ یافت نشد");
      return;
    }

    try {
      const response = await addSalesProspectActivity(Number(salesProspectId), {
        title: values.title,
        message: values.message,
        employeeId: values.employeeId,
        dateOfCompletion: values.dateOfCompletion,
        endDate: combineDateAndTime(values.endDate, values.endTime),
        reminderDate: combineDateAndTime(
          values.reminderDate,
          values.reminderTime,
        ),
        activityType: values.activityType,
        activityStatus: 0,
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

  const onerror = (err: any) => {
    console.log("err:", err);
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
      title="افزودن فعالیت"
      onClose={() => {
        setActions((prev) => ({ ...prev, add: false }));
        reset();
      }}
    >
      <form
        onSubmit={handleSubmit(onSubmit, onerror)}
        className="flex flex-col gap-2"
      >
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

        <div className="w-full flex gap-2">
          {/* activityStatus */}
          {/* <div className="w-full">
              <FormField
                control={control}
                name="activityStatus"
                errors={errors}
                renderField={(field) => (
                  <AutocompleteUI
                    label="وضعیت فعالیت"
                    selectOption={activityStatusOptions}
                    value={
                      activityStatusOptions.find(
                        (o) => o.value === field.value,
                      ) || null
                    }
                    onChange={(newVal) =>
                      field.onChange(newVal ? newVal.value : undefined)
                    }
                    onLoadMore={loadActivityStatusOptions}
                  />
                )}
              />
            </div> */}

          {/* activityTypes*/}
          <div className="w-full">
            <FormField
              control={control}
              name="activityType"
              errors={errors}
              renderField={(field) => (
                <AutocompleteUI
                  label="نوع فعالیت"
                  selectOption={activityTypesOptions}
                  value={
                    activityTypesOptions.find((o) => o.value === field.value) ||
                    null
                  }
                  onChange={(newVal) =>
                    field.onChange(newVal ? newVal.value : undefined)
                  }
                  onLoadMore={loadActivityTypesOptions}
                />
              )}
            />
          </div>

          {/* employee */}
          <div className="w-full">
            <FormField
              control={control}
              name="employeeId"
              errors={errors}
              renderField={(field) => (
                <AutocompleteUI
                  fullWidth
                  label="کارمند"
                  selectOption={[...employees, ...employeeOptions]}
                  value={
                    [...employees, ...employeeOptions].find(
                      (o) => o.value === field.value,
                    ) || null
                  }
                  onChange={(newVal) =>
                    field.onChange(newVal ? newVal.value : undefined)
                  }
                  onLoadMore={loadEmployeeOptions}
                />
              )}
            />
          </div>
        </div>

        {/* endDate */}
        <div className="w-full flex gap-2">
          <div className="w-full">
            <FormField
              control={control}
              name="endDate"
              errors={errors}
              renderField={(field) => (
                <DatePickerUI
                  fullWidth
                  label="تاریخ پایان"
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
              name="endTime"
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
              name="reminderTime"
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

        {/* message */}
        <div className="space-y-1!">
          <FormField
            control={control}
            name="message"
            errors={errors}
            renderField={(field) => (
              <TextAreaUI {...field} label="توضیحات" minRows={5} multiline />
            )}
          />
        </div>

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
