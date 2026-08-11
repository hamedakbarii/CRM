import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import { AddSalesOpportunitySchema } from "../../schema";
import toast from "react-hot-toast";
import { useTabCtx } from "@/app/providers/tabProvider/hooks";
import { useAbortableCall } from "@/shared/hooks/useAbortableCall";
import z from "zod";
import {
  createSalesOpportunity,
  getSalesOpportunityAccounts,
  getSourcesSelectList,
  // getStagesSelectList,
} from "../../services";
import { FormField } from "@/shared/ui/formField";
import { TextFieldUI } from "@/shared/ui/textFieldUI";
import { DatePickerUI } from "@/shared/ui/datePicker";
import { useSalesOpportunityCtx } from "../../ui/context/hooks";
import {
  AutocompleteUI,
  IAutoCompleteUIOptions,
} from "@/shared/ui/autoCompleteUI";
import { useState } from "react";
import { ILoadMoreParams } from "@/shared/constants/types";
import { getEmployeeSelectList } from "@/shared/services";
import { SubmitButtons } from "@/shared/ui/submitButtons";
import moment from "jalali-moment";
import { utils } from "@hassanmojab/react-modern-calendar-datepicker";
import { useAppSelector } from "@/app/store/hooks/useAppSelector";

type IForm = z.infer<typeof AddSalesOpportunitySchema>;

export default function NewSalesOpportunity() {
  const {
    handlers: { onCloseTab },
  } = useTabCtx();

  const {
    handlers: { getAllSalesOpportunityAsync },
  } = useSalesOpportunityCtx();

  const [employeeOptions, setEmployeeOptions] = useState<
    IAutoCompleteUIOptions<string, number>[]
  >([]);
  const [sourcesOptions, setSourcesOptions] = useState<
    IAutoCompleteUIOptions<string, number>[]
  >([]);
  const [accountsOptions, setAccountsOptions] = useState<
    IAutoCompleteUIOptions<string, number>[]
  >([]);
  // const [stagesOptions, setStagesOptions] = useState<
  //   IAutoCompleteUIOptions<string, number>[]
  // >([]);

  const today = utils("fa").getToday();
  const { userInfo } = useAppSelector((s) => s.user);

  const {
    control,
    formState: { errors },
    handleSubmit,
  } = useForm<IForm>({
    defaultValues: {
      title: "",
      salesDate: today,
      salesProbability: undefined,
      amount: undefined,
      opportunityAccountId: undefined,
      salesOpportunityStage: 0,
      employeeId: userInfo?.employeeId ?? undefined,
      salesOpportunitySource: 0,
      nextStep: "",
    },
    resolver: zodResolver(AddSalesOpportunitySchema),
  });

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

    const newOptions = data.list.map((d) => ({
      label: d.employeeName,
      value: d.employeeId,
    }));

    setEmployeeOptions((prev) =>
      params.PageNumber === 1 ? [...newOptions] : [...prev, ...newOptions],
    );

    return data;
  };
  const loadSourcesOptions = async (
    params: ILoadMoreParams,
    signal?: AbortSignal,
  ) => {
    const { data } = await getSourcesSelectList(
      {
        Q: params.searchedValue,
        PageNumber: params.PageNumber,
        PageSize: params.PageSize,
      },
      { signal },
    );
    if (!data) return;

    const newOptions = data.map((d) => ({
      label: d.label,
      value: d.key,
    }));

    setSourcesOptions((prev) => {
      const merged =
        params.PageNumber === 1 ? newOptions : [...prev, ...newOptions];

      return merged.filter(
        (item, index, self) =>
          index === self.findIndex((x) => x.value === item.value),
      );
    });

    return data;
  };
  const loadAccountsOptions = async (
    params: ILoadMoreParams,
    signal?: AbortSignal,
  ) => {
    const { data } = await getSalesOpportunityAccounts(
      {
        Q: params.searchedValue,
        PageNumber: params.PageNumber,
        PageSize: params.PageSize,
      },
      { signal },
    );
    if (!data) return;

    const newOptions = data.map((d) => ({
      label: d.title,
      value: d.id,
    }));

    setAccountsOptions((prev) => {
      const merged =
        params.PageNumber === 1 ? newOptions : [...prev, ...newOptions];

      return merged.filter(
        (item, index, self) =>
          index === self.findIndex((x) => x.value === item.value),
      );
    });

    return data;
  };
  // const loadStagesOptions = async (
  //   params: ILoadMoreParams,
  //   signal?: AbortSignal,
  // ) => {
  //   const { data } = await getStagesSelectList(
  //     {
  //       Q: params.searchedValue,
  //       PageNumber: params.PageNumber,
  //       PageSize: params.PageSize,
  //     },
  //     { signal },
  //   );
  //   if (!data) return;

  //   const newOptions = data.map((d) => ({
  //     label: d.label,
  //     value: d.key,
  //   }));

  //   // setStagesOptions((prev) =>
  //   //   params.PageNumber === 1 ? [...newOptions] : [...prev, ...newOptions],
  //   // );

  //   setStagesOptions((prev) => {
  //     const merged =
  //       params.PageNumber === 1 ? newOptions : [...prev, ...newOptions];

  //     return merged.filter(
  //       (item, index, self) =>
  //         index === self.findIndex((x) => x.value === item.value),
  //     );
  //   });

  //   return data;
  // };

  const { isPending, onSubmit } = useAbortableCall(
    async (values: IForm, { signal }) => {
      const salesDate = values.salesDate
        ? moment
            .from(
              `${values.salesDate.year}/${values.salesDate.month}/${values.salesDate.day}`,
              "fa",
              "YYYY/MM/DD",
            )
            .toDate()
            .toISOString()
        : undefined;

      const { data } = await createSalesOpportunity(
        {
          title: values.title,
          salesDate: salesDate,
          salesProbability: values.salesProbability,
          amount: values.amount,
          opportunityAccountId: values.opportunityAccountId,
          salesOpportunityStage: 0,
          employeeId: values.employeeId,
          salesOpportunitySource: values.salesOpportunitySource,
          nextStep: values.nextStep,
        },
        {
          signal,
        },
      );

      return data;
    },
    (data) => {
      if (data && typeof data === "string") toast.success(data);
      else if (data && (data as any)) toast.success(data as any);
      const path = `${location.pathname}${location.search}`;
      onCloseTab(path);
      getAllSalesOpportunityAsync();
    },
    (error) => console.error("ERROR_IN_ADDING_CUSTOMER_FORM", error),
  );

  return (
    <div className="w-full h-full p-4">
      <div>افزودن فرصت فروش</div>

      <form onSubmit={handleSubmit(onSubmit)} className="w-full h-full mt-10">
        <div className="grid grid-cols-2 gap-4">
          {/* title */}
          <div className="!space-y-1">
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

          {/* salesDate */}
          <div className="!space-y-1">
            <FormField
              control={control}
              name="salesDate"
              errors={errors}
              renderField={(field) => (
                <DatePickerUI
                  mode="single"
                  {...field}
                  fullWidth
                  disabled={isPending}
                  label="تاریخ فروش"
                  required
                />
              )}
            />
          </div>

          {/* salesProbability */}
          <div className="!space-y-1">
            <FormField
              control={control}
              name="salesProbability"
              errors={errors}
              renderField={(field) => (
                <TextFieldUI
                  {...field}
                  fullWidth
                  disabled={isPending}
                  label="احتمال فروش"
                  required
                  type="number"
                  onChange={(e) => {
                    const value = e;
                    field.onChange(value === "" ? undefined : Number(value));
                  }}
                />
              )}
            />
          </div>

          {/* amount */}
          <div className="!space-y-1">
            <FormField
              control={control}
              name="amount"
              errors={errors}
              renderField={(field) => (
                <TextFieldUI
                  {...field}
                  fullWidth
                  disabled={isPending}
                  label="مبلغ"
                  required
                  type="number"
                  onChange={(e) => {
                    const value = e;
                    field.onChange(value === "" ? undefined : Number(value));
                  }}
                />
              )}
            />
          </div>

          {/* opportunityAccount */}
          <div className="!space-y-1">
            <FormField
              control={control}
              name="opportunityAccountId"
              errors={errors}
              renderField={(field) => (
                <AutocompleteUI
                  selectOption={accountsOptions}
                  {...field}
                  fullWidth
                  disabled={isPending}
                  label="حساب فرصت"
                  required
                  onLoadMore={loadAccountsOptions}
                  onChange={(option) => field.onChange(option?.value)}
                  value={
                    accountsOptions.find((x) => x.value === field.value) ?? null
                  }
                />
              )}
            />
          </div>

          {/* employee */}
          <div className="!space-y-1">
            <FormField
              control={control}
              name="employeeId"
              errors={errors}
              renderField={(field) => (
                <AutocompleteUI
                  disabled={isPending}
                  label="کارمند"
                  selectOption={employeeOptions}
                  value={
                    employeeOptions.find((x) => x.value === field.value) ?? null
                  }
                  onChange={(option) => field.onChange(option?.value)}
                  onLoadMore={loadEmployeeOptions}
                  required
                />
              )}
            />
          </div>

          {/* salesOpportunitySource */}
          <div className="!space-y-1">
            <FormField
              control={control}
              name="salesOpportunitySource"
              errors={errors}
              renderField={(field) => (
                <AutocompleteUI
                  {...field}
                  disabled={isPending}
                  selectOption={sourcesOptions}
                  onLoadMore={loadSourcesOptions}
                  fullWidth
                  value={
                    sourcesOptions.find((x) => x.value === field.value) ?? null
                  }
                  onChange={(option) => field.onChange(option?.value)}
                  label="منبع فرصت"
                />
              )}
            />
          </div>

          {/* nextStep */}
          <div className="!space-y-1">
            <FormField
              control={control}
              name="nextStep"
              errors={errors}
              renderField={(field) => (
                <TextFieldUI
                  disabled={isPending}
                  {...field}
                  fullWidth
                  label="مرحله بعد "
                />
              )}
            />
          </div>
        </div>

        <div className="absolute bottom-0 left-1/2 -translate-x-1/2">
          <SubmitButtons isShowCancelBtn={false} />
        </div>
      </form>
    </div>
  );
}
