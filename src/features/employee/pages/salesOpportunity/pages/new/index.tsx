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
import { toPersianDigits } from "@/shared/lib/helper/dateTimeHelper";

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

  const [loading, setLoading] = useState(false);

  const today = utils("fa").getToday();
  const { userInfo } = useAppSelector((s) => s.user);

  const {
    control,
    formState: { errors },
    handleSubmit,
    watch,
  } = useForm<IForm>({
    defaultValues: {
      title: "",
      salesDate: today,
      salesProbability: 0,
      amount: 0,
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

    const newOptions = data?.list.map((d) => ({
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

  const { isPending, onSubmit } = useAbortableCall(
    async (values: IForm, { signal }) => {
      setLoading(true);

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

      const response = await createSalesOpportunity(
        {
          title: values.title,
          salesDate: salesDate,
          salesProbability: values.salesProbability,
          amount: values.amount,
          opportunityAccountId: values.opportunityAccountId,
          salesOpportunityStage: 1,
          employeeId: values.employeeId,
          salesOpportunitySource: values.salesOpportunitySource,
          nextStep: values.nextStep,
        },
        {
          signal,
        },
      );

      return response;
    },
    (response) => {
      const result = Array.isArray(response) ? response[0] : response;
      toast.success(result?.message || "فرصت فروش با موفقیت ثبت شد");

      const path = `${location.pathname}${location.search}`;
      onCloseTab(path);
      getAllSalesOpportunityAsync();
    },
    (error) => console.error("ERROR_IN_ADDING_CUSTOMER_FORM", error),
  );

  const salesProbability = watch("salesProbability") || 0;

  return (
    <div dir="rtl" className="min-h-full p-3 sm:p-5 lg:p-6">
      <div className="mx-auto max-w-[1600px] space-y-5">
        {/* Header */}
        <section className="relative overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
          <div className="absolute inset-x-0 top-0 h-1 bg-gradient-to-l from-slate-900 via-slate-700 to-slate-400" />

          <div className="flex flex-col gap-2 p-5 sm:p-6">
            <div className="flex flex-wrap items-center gap-2">
              <h1 className="text-xl font-bold text-slate-900 sm:text-2xl">
                افزودن فرصت فروش
              </h1>
              <span className="inline-flex items-center gap-1 rounded-full bg-emerald-50 px-2.5 py-1 text-xs font-semibold text-emerald-700 ring-1 ring-inset ring-emerald-200">
                <span className="h-1.5 w-1.5 rounded-full bg-emerald-500" />
                جدید
              </span>
            </div>
            <p className="text-sm text-slate-500">
              اطلاعات فرصت فروش جدید را وارد کنید. فیلدهای ستاره‌دار الزامی
              هستند.
            </p>
          </div>
        </section>

        {/* Form */}
        <form
          onSubmit={handleSubmit(onSubmit)}
          className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm"
        >
          {/* بخش ۱: اطلاعات اصلی */}
          <section>
            <div className="border-b border-slate-100 bg-slate-50/80 px-5 py-3 sm:px-6">
              <h2 className="text-sm font-bold text-slate-800">
                اطلاعات اصلی
              </h2>
            </div>

            <div className="grid grid-cols-1 gap-x-6 gap-y-4 p-5 sm:grid-cols-2 sm:p-6 lg:grid-cols-3">
              {/* title */}
              <FormField
                control={control}
                name="title"
                errors={errors}
                renderField={(field) => (
                  <TextFieldUI
                    {...field}
                    disabled={isPending}
                    fullWidth
                    label="عنوان"
                    required
                  />
                )}
              />

              {/* salesDate */}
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

              {/* amount */}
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

              {/* salesProbability با نمایش نوار پیشرفت */}
              <div className="sm:col-span-2 lg:col-span-3">
                <div className="grid grid-cols-1 gap-x-6 gap-y-4 sm:grid-cols-2">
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
                          field.onChange(
                            value === "" ? undefined : Number(value),
                          );
                        }}
                      />
                    )}
                  />

                  {/* نمایش بصری احتمال */}
                  <div className="flex flex-col justify-center rounded-xl border border-slate-200 bg-slate-50/60 px-4 py-3">
                    <div className="mb-2 flex items-center justify-between">
                      <span className="text-xs font-medium text-slate-500">
                        پیشرفت احتمال فروش
                      </span>
                      <span className="text-sm font-bold text-slate-800">
                        {toPersianDigits(salesProbability)}٪
                      </span>
                    </div>
                    <div className="h-2 w-full overflow-hidden rounded-full bg-slate-200">
                      <div
                        className="h-full rounded-full bg-gradient-to-l from-emerald-500 to-emerald-400 transition-all duration-500"
                        style={{
                          width: `${Math.min(Math.max(salesProbability, 0), 100)}%`,
                        }}
                      />
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </section>

          {/* بخش ۲: ارتباطات */}
          <section className="border-t border-slate-100">
            <div className="border-b border-slate-100 bg-slate-50/80 px-5 py-3 sm:px-6">
              <h2 className="text-sm font-bold text-slate-800">
                ارتباطات و مسئولیت
              </h2>
            </div>

            <div className="grid grid-cols-1 gap-x-6 gap-y-4 p-5 sm:grid-cols-2 sm:p-6 lg:grid-cols-3">
              {/* opportunityAccount */}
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
                      accountsOptions.find((x) => x.value === field.value) ??
                      null
                    }
                  />
                )}
              />

              {/* employee */}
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
                      employeeOptions.find((x) => x.value === field.value) ??
                      null
                    }
                    onChange={(option) => field.onChange(option?.value)}
                    onLoadMore={loadEmployeeOptions}
                    required
                  />
                )}
              />

              {/* salesOpportunitySource */}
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
                      sourcesOptions.find((x) => x.value === field.value) ??
                      null
                    }
                    onChange={(option) => field.onChange(option?.value)}
                    label="منبع فرصت"
                  />
                )}
              />
            </div>
          </section>

          {/* بخش ۳: قدم بعدی */}
          <section className="border-t border-slate-100">
            <div className="border-b border-slate-100 bg-slate-50/80 px-5 py-3 sm:px-6">
              <h2 className="text-sm font-bold text-slate-800">
                گام‌های بعدی
              </h2>
            </div>

            <div className="p-5 sm:p-6">
              <div className="rounded-xl border border-slate-200 bg-slate-50/60 p-3 sm:p-4">
                <FormField
                  control={control}
                  name="nextStep"
                  errors={errors}
                  renderField={(field) => (
                    <TextFieldUI
                      disabled={isPending}
                      {...field}
                      fullWidth
                      label="قدم بعدی"
                    />
                  )}
                />
              </div>
            </div>
          </section>

          {/* Footer */}
          <div className="flex justify-end border-t border-slate-100 bg-slate-50/50 px-5 py-4 sm:px-6">
            <SubmitButtons
              isShowCancelBtn={false}
              loading={loading}
              disabled={loading}
            />
          </div>
        </form>
      </div>
    </div>
  );
}