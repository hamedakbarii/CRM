import { useAbortableCall } from "@/shared/hooks/useAbortableCall";
import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import { z } from "zod";
import { AddSalesProspectSchema } from "../../schema";
import toast from "react-hot-toast";
import {
  createSalesProspect,
  getSalesProspectPrefixSelectList,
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
      salesProspectPrefix: 0,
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
          // setProvinces(null);
          return undefined;
        }

        const newOptions: IProvinceOption[] = data.list.map((item) => ({
          label: item.name,
          value: item.id,
          cities: item.cities,
        }));

        // setProvinces(data);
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
      // Always reset city first
      setValue("iranCityId", undefined);

      if (!province) {
        setCityOptions([]);
        return;
      }

      // Find province from provinceOptions (which includes cities)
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

      // Check if current city exists in new options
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

    console.log("data", data);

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
  const loadSalesProspectGenderOptions = async (
    params: ILoadMoreParams,
    signal?: AbortSignal,
  ) => {
    const { data } = await getSalesProspectPrefixSelectList(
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

  const { isPending, onSubmit } = useAbortableCall(
    async (values: IFormOutput, { signal }) => {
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
          salesProspectPrefix: values.salesProspectPrefix,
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
      getSalesProspectList({});
    },
    (error) => console.error("ERROR_IN_ADDING_CUSTOMER_FORM", error),
    undefined,
  );

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="relative h-full">
      <div className="grid grid-cols-3 gap-6 p-6">
        {/* title */}
        <div className="space-y-1! ">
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
        </div>

        <div className="flex">
          {/* gender */}
          <div className="w-[200px]">
            <FormField
              control={control}
              name="salesProspectPrefix"
              errors={errors}
              renderField={(field) => (
                <AutocompleteUI
                  {...field}
                  selectOption={prefixOptions}
                  value={
                    prefixOptions.find((x) => x.value === field.value) ?? null
                  }
                  label="پیشوند"
                  onLoadMore={loadSalesProspectGenderOptions}
                  onChange={(option) => field.onChange(option?.value)}
                />
              )}
            />
          </div>

          {/* targetFullName */}
          <div className="w-full">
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
        </div>

        {/* targetCompany */}
        <div className="space-y-1!">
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

        {/* cellPhoneNumber */}
        <div className="space-y-1!">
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
                inputProps={{
                  maxLength: 11,
                  pattern: "[0-9]*",
                }}
              />
            )}
          />
        </div>

        {/* telephoneNumber */}
        <div className="space-y-1!">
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
        </div>

        {/* emailAddress */}
        <div className="space-y-1!">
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
        </div>

        <div className="col-span-full grid grid-cols-3 gap-6">
          <div className="col-span-1 flex w-full">
            {/* province */}
            <div className="w-full">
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
                      // disabled={disabled}
                      label="استان"
                      selectOption={provinceOptions}
                      value={selected}
                      onChange={(o) => {
                        // store the primitive value in the form field, but pass the option to loader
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
            </div>

            {/* city */}
            <div className="w-full">
              <FormField
                control={control}
                name="iranCityId"
                errors={errors}
                renderField={(field) => {
                  const selected =
                    cityOptions?.find((c) => c.value === field.value) ?? null;

                  return (
                    <AutocompleteUI
                      // disabled={disabled}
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
            </div>
          </div>

          {/* address */}
          <div className="col-span-2">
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

        {/* positionInOrganization */}
        <div className="space-y-1!">
          <FormField
            control={control}
            name="positionInOrganization"
            errors={errors}
            renderField={(field) => (
              <AutocompleteUI
                selectOption={positionOptions}
                onLoadMore={loadPositionOptions}
                value={
                  positionOptions.find((x) => x.value === field.value) ?? null
                }
                disabled={isPending}
                fullWidth
                label="سمت"
                onChange={(option) => field.onChange(option?.value)}
              />
            )}
          />
        </div>

        {/* webAddress */}
        <div className="space-y-1!">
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
        </div>

        {/* product */}
        <div className="space-y-1!">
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
        </div>

        {/* source */}
        <div className="space-y-1!">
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
        </div>

        {/* Status */}
        <div className="space-y-1!">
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
        </div>

        {/* numberOfPersonnel */}
        <div className="space-y-1!">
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
        </div>

        {/* rank */}
        <div className="space-y-1!">
          <FormField
            control={control}
            name="rank"
            errors={errors}
            renderField={(field) => (
              <AutocompleteUI
                {...field}
                selectOption={rankOptions}
                value={rankOptions.find((x) => x.value === field.value) ?? null}
                label="رتبه"
                onLoadMore={loadSalesProspectRanksOptions}
                onChange={(option) => field.onChange(option?.value)}
              />
            )}
          />
        </div>

        {/* marketerName */}
        <div className="space-y-1!">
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
        </div>

        <div className="col-span-2 flex items-center">
          {/* hasAnySoftwareYet */}
          <div className="w-[300px]">
            <FormField
              control={control}
              name="hasAnySoftwareYet"
              errors={errors}
              renderField={(field) => (
                <FormControlLabel
                  disabled={isPending}
                  control={
                    <Checkbox
                      {...field}
                      checked={Boolean(field.value)}
                      onChange={(_, checked) => field.onChange(checked)}
                      size="small"
                    />
                  }
                  label="محصول قبلی داشته است؟"
                />
              )}
            />
          </div>

          {/* currentSoftwareName */}
          {hasAnySoftware === true && (
            <div className="space-y-1! w-full">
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

      <div className="absolute bottom-0 left-1/2 -translate-x-1/2">
        <SubmitButtons
          loading={loading}
          disabled={loading}
          isShowCancelBtn={false}
        />
      </div>
    </form>
  );
}
