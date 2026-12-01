import { useAbortableCall } from "@/shared/hooks/useAbortableCall";
import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import { z } from "zod";
import { AddSalesProspectSchema } from "../../schema";
import toast from "react-hot-toast";
import {
  createSalesProspect,
  getCreateProspectReason,
  getPrefixSelectList,
  getSalesProspectRanksSelectList,
  getSalesProspectSourceSelectList,
  getSalesProspectStatusSelectList,
} from "../../services";
import { SubmitButtons } from "@/shared/ui/submitButtons";
import { FormField } from "@/shared/ui/formField";
import { TextFieldUI } from "@/shared/ui/textFieldUI";
import { useSalesProspectCtx } from "../context/hooks";
import {
  Checkbox,
  FormControl,
  FormControlLabel,
  MenuItem,
  Select,
} from "@mui/material";
import {
  AutocompleteUI,
  IAutoCompleteUIOptions,
} from "@/shared/ui/autoCompleteUI";
import { useCallback, useRef, useState } from "react";
import { ILoadMoreParams } from "@/shared/constants/types";
import {
  getPositionsInOrganization,
  getProvinceSelectList,
} from "@/shared/services";
import { useTabCtx } from "@/app/providers/tabProvider/hooks";
import { IGetProvinceSelectListResponse } from "@/shared/services/models/getProvinceSelectList";

interface IProvinceOption extends IAutoCompleteUIOptions<string, number> {
  cities?: Array<{ id: number; name: string }>;
}

type IFormValues = z.input<typeof AddSalesProspectSchema>;
type IFormOutput = z.infer<typeof AddSalesProspectSchema>;

export default function AddSaleProspect() {
  const {
    handlers: { onCloseTab },
  } = useTabCtx();

  const {
    states: { productsList },
    handlers: { getSalesProspectList },
  } = useSalesProspectCtx();

  const [sourceOptions, setSourceOptions] = useState<
    IAutoCompleteUIOptions<string, number>[]
  >([]);
  const [statusOptions, setStatusOptions] = useState<
    IAutoCompleteUIOptions<string, number>[]
  >([]);
  const [rankOptions, setRankOptions] = useState<
    IAutoCompleteUIOptions<string, number>[]
  >([]);
  const [provinceOptions, setProvinceOptions] = useState<IProvinceOption[]>([]);
  const [cityOptions, setCityOptions] = useState<
    IAutoCompleteUIOptions<string, number>[]
  >([]);
  const [prefixOptions, setPrefixOptions] = useState<
    IAutoCompleteUIOptions<string, number>[]
  >([]);
  const [positionOptions, setPositionOptions] = useState<
    IAutoCompleteUIOptions<string, number>[]
  >([]);
  const [createReasonOptions, setCreateReasonOptions] = useState<
    IAutoCompleteUIOptions<string, number>[]
  >([]);
  const [loading, setLoading] = useState(false);

  const {
    control,
    formState: { errors },
    handleSubmit,
    getValues,
    setValue,
    watch,
  } = useForm<IFormValues, any, IFormOutput>({
    defaultValues: {
      title: "",
      targetFullName: "",
      targetCompany: "",
      cellPhoneNumber: "",
      telephoneNumber: "",
      emailAddress: "",
      address: "",
      iranCityId: undefined,
      province: undefined,
      positionInOrganization: undefined,
      webAddress: "",
      marketerName: "",
      currentSoftwareName: "",
      productId: 1,
      source: 0,
      salesProspectsStatus: 0,
      employeeId: undefined,
      numberOfPersonnel: undefined,
      hasAnySoftwareYet: false,
      rank: 0,
      personPrefix: 0,
      salesProspectCreateReason: 1,
    },
    resolver: zodResolver(AddSalesProspectSchema),
  });

  const hasAnySoftware = watch("hasAnySoftwareYet");
  const targetCompanyWasEdited = useRef(false);
  const autoFilledTargetCompany = useRef("");

  const handleTitleChange = (title: string) => {
    const currentTargetCompany = getValues("targetCompany");
    const isStillAutoFilled =
      !targetCompanyWasEdited.current &&
      (currentTargetCompany === "" ||
        currentTargetCompany === autoFilledTargetCompany.current);

    if (isStillAutoFilled) {
      setValue("targetCompany", title, { shouldDirty: true });
      autoFilledTargetCompany.current = title;
    }
  };

  const loadProvinceOptions = useCallback(
    async (
      params: ILoadMoreParams,
      signal?: AbortSignal,
    ): Promise<IGetProvinceSelectListResponse | undefined> => {
      try {
        const { data } = await getProvinceSelectList(
          {
            Q: params.searchedValue,
            PageNumber: params.PageNumber,
            PageSize: params.PageSize,
          },
          { signal },
        );

        if (!data) {
          return undefined;
        }

        const newOptions: IProvinceOption[] = data.list.map((item) => ({
          label: item.name,
          value: item.id,
          cities: item.cities,
        }));

        setProvinceOptions((prev) =>
          params.PageNumber === 1 ? [...newOptions] : [...prev, ...newOptions],
        );

        return data;
      } catch (error) {
        console.error("Error loading provinces:", error);
        return undefined;
      }
    },
    [],
  );

  const loadCityOptions = useCallback(
    (
      province: IAutoCompleteUIOptions<string, number> | null,
      autoSelectFirst: boolean = true,
    ) => {
      setValue("iranCityId", undefined);

      if (!province) {
        setCityOptions([]);
        return;
      }

      const targetProvince = provinceOptions.find(
        (p) => p.value === province.value,
      );

      if (!targetProvince || !targetProvince.cities) {
        setCityOptions([]);
        return;
      }

      const options = targetProvince.cities.map((c) => ({
        label: c.name,
        value: c.id,
      }));

      setCityOptions(options);

      const currentCity = watch("iranCityId");
      const isCurrentCityValid =
        currentCity !== undefined &&
        options.some((opt) => opt.value === currentCity);

      if (isCurrentCityValid) {
        setValue("iranCityId", currentCity);
      } else if (autoSelectFirst && options.length > 0) {
        setValue("iranCityId", options[0].value);
      }
    },
    [provinceOptions, setValue, watch],
  );

  const loadSalesProspectSourceOptions = async (
    params: ILoadMoreParams,
    signal?: AbortSignal,
  ) => {
    const { data } = await getSalesProspectSourceSelectList(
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

    setSourceOptions((prev) => {
      const merged =
        params.PageNumber === 1 ? newOptions : [...prev, ...newOptions];

      return merged.filter(
        (item, index, self) =>
          index === self.findIndex((x) => x.value === item.value),
      );
    });

    return data;
  };

  const loadSalesProspectStatusOptions = async (
    params: ILoadMoreParams,
    signal?: AbortSignal,
  ) => {
    const { data } = await getSalesProspectStatusSelectList(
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

    setStatusOptions((prev) => {
      const merged =
        params.PageNumber === 1 ? newOptions : [...prev, ...newOptions];

      return merged.filter(
        (item, index, self) =>
          index === self.findIndex((x) => x.value === item.value),
      );
    });

    return data;
  };

  const loadSalesProspectRanksOptions = async (
    params: ILoadMoreParams,
    signal?: AbortSignal,
  ) => {
    const { data } = await getSalesProspectRanksSelectList(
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

    setRankOptions((prev) => {
      const merged =
        params.PageNumber === 1 ? newOptions : [...prev, ...newOptions];

      return merged.filter(
        (item, index, self) =>
          index === self.findIndex((x) => x.value === item.value),
      );
    });

    return data;
  };

  const loadGenderOptions = async (
    params: ILoadMoreParams,
    signal?: AbortSignal,
  ) => {
    const { data } = await getPrefixSelectList(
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

    setPrefixOptions((prev) => {
      const merged =
        params.PageNumber === 1 ? newOptions : [...prev, ...newOptions];

      return merged.filter(
        (item, index, self) =>
          index === self.findIndex((x) => x.value === item.value),
      );
    });

    return data;
  };

  const loadPositionOptions = async (
    _params: ILoadMoreParams,
    signal?: AbortSignal,
  ) => {
    const { data } = await getPositionsInOrganization({ signal });

    if (!data) return undefined;

    const options = data.map((d) => ({
      value: d.key,
      label: d.label,
    }));

    setPositionOptions(options);
    return data;
  };

  const loadCreateProspectReason = useCallback(
    async (params: ILoadMoreParams, signal?: AbortSignal) => {
      const { data } = await getCreateProspectReason(
        {
          Q: params.searchedValue,
          PageNumber: params.PageNumber,
          PageSize: params.PageSize,
        },
        { signal },
      );

      if (!data) return;

      const newOptions = data.map((d) => ({
        value: d.key,
        label: d.label,
      }));

      setCreateReasonOptions((prev) => {
        const merged =
          params.PageNumber === 1 ? newOptions : [...prev, ...newOptions];

        return merged.filter(
          (item, index, self) =>
            index === self.findIndex((x) => x.value === item.value),
        );
      });

      return data;
    },
    [],
  );

  const { isPending, onSubmit } = useAbortableCall(
    async (values: IFormOutput, { signal }) => {
      if (!values?.title) {
        toast.error("عنوان سرنخ فروش الزامی است.");
        return;
      }

      if (!values?.targetFullName) {
        toast.error("نام کامل سرنخ فروش الزامی است.");
        return;
      }

      if (!values?.cellPhoneNumber) {
        toast.error("شماره همراه سرنخ فروش الزامی است.");
        return;
      }

      if (!values?.positionInOrganization) {
        toast.error("سمت در سازمان الزامی است.");
        return;
      }

      if (!values?.province) {
        toast.error("استان الزامی است.");
        return;
      }

      setLoading(true);
      const { data } = await createSalesProspect(
        {
          title: values.title,
          targetFullName: values.targetFullName,
          targetCompany: values.targetCompany,
          cellPhoneNumber: values.cellPhoneNumber,
          telephoneNumber: values.telephoneNumber,
          emailAddress: values.emailAddress,
          address: values.address,
          positionInOrganization: values.positionInOrganization,
          webAddress: values.webAddress,
          marketerName: values.marketerName,
          currentSoftwareName: values.currentSoftwareName,
          productId: values.productId,
          source: values.source,
          salesProspectsStatus: values.salesProspectsStatus,
          employeeId: values.employeeId,
          numberOfPersonnel: values.numberOfPersonnel,
          hasAnySoftwareYet: values.hasAnySoftwareYet,
          rank: values.rank,
          iranCityId: values.iranCityId,
          personPrefix: values.personPrefix,
          salesProspectCreateReason: values?.salesProspectCreateReason,
        },
        {
          signal,
        },
      );

      setTimeout(() => {
        setLoading(false);
      }, 3000);

      return data;
    },
    (data) => {
      if (data && typeof data === "string") toast.success(data);
      else if (data && (data as any)) toast.success(data as any);
      const path = `${location.pathname}${location.search}`;
      onCloseTab(path);
      getSalesProspectList({});
    },
    (error) => console.error("ERROR_IN_ADDING_CUSTOMER_FORM", error),
    undefined,
  );

  return (
    <div dir="rtl" className="min-h-full p-3 sm:p-5 lg:p-6">
      <div className="mx-auto w-[95%] space-y-5">
        {/* Header */}
        <section className="relative overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
          <div className="absolute inset-x-0 top-0 h-1 bg-gradient-to-l from-slate-900 via-slate-700 to-slate-400" />

          <div className="flex flex-col gap-2 p-5 sm:p-6">
            <div className="flex flex-wrap items-center gap-2">
              <h1 className="text-xl font-bold text-slate-900 sm:text-2xl">
                افزودن سرنخ فروش
              </h1>
              <span className="inline-flex items-center gap-1 rounded-full bg-sky-50 px-2.5 py-1 text-xs font-semibold text-sky-700 ring-1 ring-inset ring-sky-200">
                <span className="h-1.5 w-1.5 rounded-full bg-sky-500" />
                جدید
              </span>
            </div>
            <p className="text-sm text-slate-500">
              اطلاعات سرنخ جدید را وارد کنید. فیلدهای ستاره‌دار الزامی هستند.
            </p>
          </div>
        </section>

        {/* Form */}
        <form
          onSubmit={handleSubmit(onSubmit)}
          className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm"
        >
          {/* بخش ۱: اطلاعات پایه */}
          <section>
            <div className="border-b border-slate-100 bg-slate-50/80 px-5 py-3 sm:px-6">
              <h2 className="text-sm font-bold text-slate-800">اطلاعات پایه</h2>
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
                    onChange={(value) => {
                      field.onChange(value);
                      handleTitleChange(value);
                    }}
                  />
                )}
              />

              {/* gender + targetFullName */}
              <div className="grid grid-cols-[minmax(150px,170px)_1fr] items-start gap-2 lg:col-span-2">
                <FormField
                  control={control}
                  name="personPrefix"
                  errors={errors}
                  renderField={(field) => (
                    <AutocompleteUI
                      {...field}
                      selectOption={prefixOptions}
                      value={
                        prefixOptions.find((x) => x.value === field.value) ??
                        null
                      }
                      label="پیشوند"
                      onLoadMore={loadGenderOptions}
                      onChange={(option) => field.onChange(option?.value)}
                    />
                  )}
                />
                <FormField
                  control={control}
                  name="targetFullName"
                  errors={errors}
                  renderField={(field) => (
                    <TextFieldUI
                      {...field}
                      disabled={isPending}
                      fullWidth
                      label="نام کامل"
                      required
                    />
                  )}
                />
              </div>

              {/* targetCompany */}
              <FormField
                control={control}
                name="targetCompany"
                errors={errors}
                renderField={(field) => (
                  <TextFieldUI
                    {...field}
                    disabled={isPending}
                    fullWidth
                    label="نام سازمان"
                    onChange={(value) => {
                      if (value !== autoFilledTargetCompany.current) {
                        targetCompanyWasEdited.current = true;
                      }
                      field.onChange(value);
                    }}
                  />
                )}
              />
            </div>
          </section>

          {/* بخش ۲: اطلاعات تماس و موقعیت */}
          <section className="border-t border-slate-100">
            <div className="border-b border-slate-100 bg-slate-50/80 px-5 py-3 sm:px-6">
              <h2 className="text-sm font-bold text-slate-800">
                اطلاعات تماس و موقعیت
              </h2>
            </div>

            <div className="grid grid-cols-1 gap-x-6 gap-y-4 p-5 sm:grid-cols-2 sm:p-6 lg:grid-cols-3">
              {/* cellPhoneNumber */}
              <FormField
                control={control}
                name="cellPhoneNumber"
                errors={errors}
                renderField={(field) => (
                  <TextFieldUI
                    {...field}
                    disabled={isPending}
                    fullWidth
                    label="شماره همراه"
                    required
                    inputProps={{
                      maxLength: 11,
                      pattern: "[0-9]*",
                    }}
                  />
                )}
              />

              {/* telephoneNumber */}
              <FormField
                control={control}
                name="telephoneNumber"
                errors={errors}
                renderField={(field) => (
                  <TextFieldUI
                    {...field}
                    disabled={isPending}
                    fullWidth
                    label="شماره ثابت"
                    inputProps={{
                      maxLength: 11,
                      pattern: "[0-9]*",
                    }}
                  />
                )}
              />

              {/* emailAddress */}
              <FormField
                control={control}
                name="emailAddress"
                errors={errors}
                renderField={(field) => (
                  <TextFieldUI
                    {...field}
                    disabled={isPending}
                    fullWidth
                    label="ایمیل"
                    type="email"
                  />
                )}
              />

              {/* webAddress */}
              <FormField
                control={control}
                name="webAddress"
                errors={errors}
                renderField={(field) => (
                  <TextFieldUI
                    {...field}
                    disabled={isPending}
                    fullWidth
                    label="آدرس وب"
                  />
                )}
              />

              {/* province */}
              <FormField
                control={control}
                name="province"
                errors={errors}
                renderField={(field) => {
                  const selected =
                    provinceOptions?.find((p) => p.value === field.value) ??
                    null;

                  return (
                    <AutocompleteUI
                      label="استان"
                      selectOption={provinceOptions}
                      value={selected}
                      onChange={(o) => {
                        field.onChange(o ? (o.value as number) : undefined);
                        loadCityOptions(
                          o as IAutoCompleteUIOptions<string, number> | null,
                          true,
                        );
                      }}
                      required
                      onLoadMore={loadProvinceOptions}
                    />
                  );
                }}
              />

              {/* city */}
              <FormField
                control={control}
                name="iranCityId"
                errors={errors}
                renderField={(field) => {
                  const selected =
                    cityOptions?.find((c) => c.value === field.value) ?? null;

                  return (
                    <AutocompleteUI
                      label="شهر"
                      required
                      selectOption={cityOptions}
                      value={selected}
                      onChange={(o) =>
                        field.onChange(o ? (o.value as number) : undefined)
                      }
                    />
                  );
                }}
              />

              {/* address - full width */}
              <div className="sm:col-span-2 lg:col-span-3">
                <FormField
                  control={control}
                  name="address"
                  errors={errors}
                  renderField={(field) => (
                    <TextFieldUI
                      {...field}
                      disabled={isPending}
                      fullWidth
                      label="آدرس"
                    />
                  )}
                />
              </div>
            </div>
          </section>

          {/* بخش ۳: اطلاعات سازمانی و فروش */}
          <section className="border-t border-slate-100">
            <div className="border-b border-slate-100 bg-slate-50/80 px-5 py-3 sm:px-6">
              <h2 className="text-sm font-bold text-slate-800">سایر</h2>
            </div>

            <div className="grid grid-cols-1 gap-x-6 gap-y-4 p-5 sm:grid-cols-2 sm:p-6 lg:grid-cols-3">
              {/* positionInOrganization */}
              <FormField
                control={control}
                name="positionInOrganization"
                errors={errors}
                renderField={(field) => (
                  <AutocompleteUI
                    selectOption={positionOptions}
                    onLoadMore={loadPositionOptions}
                    value={
                      positionOptions.find((x) => x.value === field.value) ??
                      null
                    }
                    disabled={isPending}
                    fullWidth
                    required
                    label="سمت"
                    onChange={(option) => field.onChange(option?.value)}
                  />
                )}
              />

              {/* product */}
              <FormField
                control={control}
                name="productId"
                errors={errors}
                renderField={(field) => (
                  <FormControl fullWidth size="small">
                    <Select
                      required
                      {...field}
                      labelId="sales-prospect-product-label"
                      label=""
                      value={field.value ?? ""}
                      onChange={(e) => field.onChange(Number(e.target.value))}
                      displayEmpty
                    >
                      {productsList?.list?.map((o) => (
                        <MenuItem key={o.id} value={o.id}>
                          {o.name}
                        </MenuItem>
                      ))}
                    </Select>
                  </FormControl>
                )}
              />

              {/* source */}
              <FormField
                control={control}
                name="source"
                errors={errors}
                renderField={(field) => (
                  <AutocompleteUI
                    {...field}
                    value={
                      sourceOptions.find((x) => x.value === field.value) ?? null
                    }
                    selectOption={sourceOptions}
                    label="منبع"
                    onLoadMore={loadSalesProspectSourceOptions}
                    onChange={(option) => field.onChange(option?.value)}
                  />
                )}
              />

              {/* Status */}
              <FormField
                control={control}
                name="salesProspectsStatus"
                errors={errors}
                renderField={(field) => (
                  <AutocompleteUI
                    {...field}
                    value={
                      statusOptions.find((x) => x.value === field.value) ?? null
                    }
                    selectOption={statusOptions}
                    label="وضعیت"
                    onLoadMore={loadSalesProspectStatusOptions}
                    onChange={(option) => field.onChange(option?.value)}
                  />
                )}
              />

              {/* numberOfPersonnel */}
              <FormField
                control={control}
                name="numberOfPersonnel"
                errors={errors}
                renderField={(field) => (
                  <TextFieldUI
                    {...field}
                    disabled={isPending}
                    fullWidth
                    label="تعداد پرسنل"
                    type="number"
                  />
                )}
              />

              {/* rank */}
              <FormField
                control={control}
                name="rank"
                errors={errors}
                renderField={(field) => (
                  <AutocompleteUI
                    {...field}
                    selectOption={rankOptions}
                    value={
                      rankOptions.find((x) => x.value === field.value) ?? null
                    }
                    label="رتبه"
                    onLoadMore={loadSalesProspectRanksOptions}
                    onChange={(option) => field.onChange(option?.value)}
                  />
                )}
              />

              {/* marketerName */}
              <FormField
                control={control}
                name="marketerName"
                errors={errors}
                renderField={(field) => (
                  <TextFieldUI
                    {...field}
                    disabled={isPending}
                    fullWidth
                    label="نام بازاریاب"
                  />
                )}
              />

              {/* salesProspectCreateReason */}
              <FormField
                control={control}
                name="salesProspectCreateReason"
                errors={errors}
                renderField={(field) => (
                  <AutocompleteUI
                    {...field}
                    selectOption={createReasonOptions}
                    value={
                      createReasonOptions.find(
                        (x) => x.value === field.value,
                      ) ?? null
                    }
                    label="علت ایجاد سرنخ"
                    onLoadMore={loadCreateProspectReason}
                    onChange={(option) => field.onChange(option?.value)}
                  />
                )}
              />
            </div>
          </section>

          {/* بخش ۴: محصول قبلی */}
          <section className="border-t border-slate-100 p-5 sm:p-6">
            <div className="rounded-xl border border-slate-200 bg-slate-50/60 p-3 sm:p-4">
              <div className="flex flex-col gap-3 lg:flex-row lg:items-center">
                <div className="flex items-center gap-2 lg:min-w-[250px]">
                  <FormField
                    control={control}
                    name="hasAnySoftwareYet"
                    errors={errors}
                    renderField={(field) => (
                      <FormControlLabel
                        disabled={isPending}
                        className="!m-0"
                        control={
                          <Checkbox
                            {...field}
                            checked={Boolean(field.value)}
                            onChange={(_, checked) => field.onChange(checked)}
                            size="small"
                          />
                        }
                        label=""
                      />
                    )}
                  />
                  <p className="text-sm font-medium text-slate-700">
                    آیا محصول قبلی دارد؟
                  </p>
                </div>

                {hasAnySoftware === true && (
                  <div className="w-full lg:max-w-xl">
                    <FormField
                      control={control}
                      name="currentSoftwareName"
                      errors={errors}
                      renderField={(field) => (
                        <TextFieldUI
                          {...field}
                          disabled={isPending}
                          fullWidth
                          label="نام محصول قبلی"
                        />
                      )}
                    />
                  </div>
                )}
              </div>
            </div>
          </section>

          {/* Footer */}
          <div className="flex justify-end border-t border-slate-100 bg-slate-50/50 px-5 py-4 sm:px-6">
            <SubmitButtons
              loading={loading}
              disabled={loading}
              isShowCancelBtn={false}
            />
          </div>
        </form>
      </div>
    </div>
  );
}
