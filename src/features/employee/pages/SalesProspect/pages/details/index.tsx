import { useCallback, useEffect, useState } from "react";
import { useParams } from "react-router-dom";
import {
  getSalesProspectById,
  getPrefixSelectList,
  getSalesProspectRanksSelectList,
  getSalesProspectSourceSelectList,
  getSalesProspectStatusSelectList,
  updateSalesProspect,
  getCreateProspectReason,
} from "../../services";
import SalesProspectActivities from "./components/salesProspectActivities/ui";
import SalesProspectNotes from "./components/salesProspectNotes/ui";
import { SubmitButtons } from "@/shared/ui/submitButtons";
import { FormField } from "@/shared/ui/formField";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Checkbox, FormControlLabel } from "@mui/material";
import z from "zod";
import { AddSalesProspectSchema } from "../../schema";
import { useAbortableCall } from "@/shared/hooks/useAbortableCall";
import { ILoadMoreParams } from "@/shared/constants/types";
import {
  getPositionsInOrganization,
  getProductsSelectList,
  getProvinceSelectList,
} from "@/shared/services";
import { IAutoCompleteUIOptions } from "@/shared/ui/autoCompleteUI";
import { IGetSalesProspectByIdResponse } from "../../services/types";
import { EditableField } from "./components/editableField";
import { ButtonUI } from "@/shared/ui/buttonUI";
import ConvertToOpportunityModal from "./components/convertToOpportunityModal";
import { SalesProspectNotesProvider } from "./components/salesProspectNotes/ui/context";
import { IGetProvinceSelectListResponse } from "@/shared/services/models/getProvinceSelectList";
import toast from "react-hot-toast";
import { ToShamsiDate } from "@/shared/lib/helper/dateTimeHelper";
import { useTabCtx } from "@/app/providers/tabProvider/hooks";
import {
  EmployeeRoutes,
  EmployeeRoutesLabel,
} from "@/app/routes/privateRoutes/employee/types";
import { EditableAutocomplete } from "./components/EditableAutocomplete";

type IFormValues = z.input<typeof AddSalesProspectSchema>;
type IFormOutput = z.infer<typeof AddSalesProspectSchema>;

interface IProvinceOption extends IAutoCompleteUIOptions<string, number> {
  cities?: Array<{ id: number; name: string }>;
}

export default function SalesProspectDetails() {
  const {
    handlers: { onNavigate, onCloseTab },
  } = useTabCtx();

  const [data, setData] = useState<IGetSalesProspectByIdResponse>();
  const [isLoading, setIsLoading] = useState<boolean>(false);

  const [productsOptions, setProductsOptions] = useState<
    IAutoCompleteUIOptions<string, number>[]
  >([]);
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
  const [createReasonOptions, setCreateReasonOptions] = useState<
    IAutoCompleteUIOptions<string, number>[]
  >([]);
  const [positionOptions, setPositionOptions] = useState<any[]>();

  const [isShowConvertModal, setIsShowConvertModal] = useState<boolean>(false);

  const params = useParams();
  const id = Number(params.salesProspectId);

  const buildDefaultValues = (source: any): IFormValues => ({
    title: source?.title ?? "",
    targetFullName: source?.targetFullName ?? "",
    targetCompany: source?.targetCompany ?? "",
    cellPhoneNumber: source?.cellPhoneNumber ?? "",
    telephoneNumber: source?.telephoneNumber ?? "",
    emailAddress: source?.emailAddress ?? "",
    address: source?.address ?? "",
    positionInOrganization:
      source?.positionInOrganization?.key ??
      source?.positionInOrganization ??
      undefined,
    webAddress: source?.webAddress ?? "",
    marketerName: source?.marketerName ?? "",
    currentSoftwareName: source?.currentSoftwareName ?? "",
    productId: source?.product?.id ?? undefined,
    source: source?.source?.key ?? undefined,
    salesProspectsStatus: source?.salesProspectsStatus?.key ?? undefined,
    employeeId: source?.employee?.employeeId ?? undefined,
    numberOfPersonnel: source?.numberOfPersonnel ?? undefined,
    rank: source?.rank?.key ?? undefined,
    hasAnySoftwareYet: source?.hasAnySoftwareYet ?? false,
    personPrefix: source?.personPrefix?.key ?? undefined,
    iranCityId: source?.city?.id ?? source?.iranCityId ?? undefined,
    salesProspectCreateReason: source?.salesProspectCreateReason?.key,
  });

  const {
    control,
    formState: { errors },
    handleSubmit,
    reset,
    watch,
  } = useForm<IFormValues, any, IFormOutput>({
    defaultValues: buildDefaultValues(data),
    resolver: zodResolver(AddSalesProspectSchema),
  });

  const hasAnySoftware = watch("hasAnySoftwareYet");

  const loadProductsOptions = async (
    params: ILoadMoreParams,
    signal?: AbortSignal,
  ) => {
    const { data } = await getProductsSelectList(
      {
        Q: params.searchedValue,
        PageNumber: params.PageNumber,
        PageSize: params.PageSize,
      },
      { signal },
    );
    if (!data) return;

    const newOptions = data.list.map((d) => ({
      label: d.name,
      value: d.id,
    }));

    setProductsOptions((prev) =>
      params.PageNumber === 1 ? [...newOptions] : [...prev, ...newOptions],
    );

    return data;
  };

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

  const loadSalesProspectGenderOptions = async (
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
    _params?: ILoadMoreParams,
    signal?: AbortSignal,
  ) => {
    const { data } = await getPositionsInOrganization({ signal });

    if (!data) return undefined;

    const options = data.map((d) => ({
      label: d.label,
      value: d.key,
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

  const { onSubmit } = useAbortableCall(
    async (values: IFormOutput, { signal }) => {
      setIsLoading(true);
      const response = await updateSalesProspect(
        id,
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
          rank: values.rank,
          hasAnySoftwareYet: values.hasAnySoftwareYet,
          iranCityId: values.iranCityId,
          personPrefix: values.personPrefix,
          salesProspectCreateReason: values?.salesProspectCreateReason,
        },
        { signal },
      );

      toast.success(response?.data as any);
      const path = `${location.pathname}${location.search}`;
      onCloseTab(path);
      return response;
    },
  );

  const onerror = (err: any) => {
    console.log("err", err);
  };

  useEffect(() => {
    if (data) {
      reset(buildDefaultValues(data));
    }
  }, [data, reset]);

  useEffect(() => {
    loadPositionOptions();
  }, []);

  useEffect(() => {
    const getById = async () => {
      if (!id) return;

      setIsLoading(true);
      try {
        const response = await getSalesProspectById(Number(id));
        setData(response?.data);
        const item = response.data;

        if (item.province) {
          const provinceResponse = await loadProvinceOptions({
            searchedValue: item.province.name,
            PageNumber: 1,
            PageSize: 10,
          });
          const province = provinceResponse?.list.find(
            (option) => option.id === item.province.id,
          );

          if (province?.cities) {
            setCityOptions(
              province.cities.map((city) => ({
                label: city.name,
                value: city.id,
              })),
            );
          }
        }

        setSourceOptions([
          {
            label: item.source.label,
            value: item.source.key,
          },
        ]);
      } catch (error) {
        console.error("ERROR_IN_FETCHING_SALES_PROSPECT", error);
      } finally {
        setIsLoading(false);
      }
    };

    getById();
  }, [id]);

  if (isLoading) {
    return (
      <div
        dir="rtl"
        className="h-screen flex items-center justify-center rounded-2xl"
      >
        <div className="flex flex-col items-center gap-4">
          <div className="h-10 w-10 rounded-full border-4 border-slate-200 border-t-slate-700 animate-spin" />
          <p className="text-sm font-medium text-slate-500">
            در حال دریافت اطلاعات سرنخ...
          </p>
        </div>
      </div>
    );
  }

  return (
    <div dir="rtl" className="min-h-full p-3 sm:p-5 lg:p-6">
      <div className="mx-auto w-[95%] space-y-5">
        {/* Header */}
        <section className="relative overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
          <div className="absolute inset-x-0 top-0 h-1 bg-gradient-to-l from-slate-900 via-slate-700 to-slate-400" />

          <div className="flex flex-col gap-4 p-5 sm:p-6 lg:flex-row lg:items-center lg:justify-between">
            <div className="flex min-w-0 items-center gap-4">
              <div className="min-w-0">
                <div className="mb-1 flex flex-wrap items-center gap-2">
                  <h1 className="truncate text-xl font-bold text-slate-900 sm:text-2xl">
                    {data?.targetCompany || "سرنخ فروش"}
                    <span className="mx-2 text-lg text-gray-500">
                      ({data?.title})
                    </span>
                  </h1>

                  {data?.converted ? (
                    <span className="inline-flex items-center gap-1 rounded-full bg-emerald-50 px-2.5 py-1 text-xs font-semibold text-emerald-700 ring-1 ring-inset ring-emerald-200">
                      <span className="h-1.5 w-1.5 rounded-full bg-emerald-500" />
                      تبدیل شده
                    </span>
                  ) : (
                    ""
                  )}
                </div>

                <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-sm text-slate-500">
                  <span>{data?.targetFullName || "سازمان ثبت نشده"}</span>
                  {data?.emailAddress && (
                    <span className="hidden sm:inline">•</span>
                  )}
                  {data?.emailAddress && (
                    <span className="truncate">{data.emailAddress}</span>
                  )}
                </div>
              </div>
            </div>

            {!data?.converted && (
              <ButtonUI
                className="!min-h-10 !rounded-xl !bg-slate-900 !px-5 !text-white shadow-sm transition-all hover:!bg-slate-800 hover:shadow-md"
                onClick={() => setIsShowConvertModal(true)}
              >
                تبدیل به فرصت فروش
              </ButtonUI>
            )}
          </div>
        </section>

        {/* Conversion notice */}
        {data?.converted && (
          <section className="rounded-2xl border border-amber-200 bg-gradient-to-l from-amber-50 to-white p-4 shadow-sm flex justify-center items-center">
            <div className="flex flex-col gap-3 sm:flex-row sm:flex-wrap sm:items-center">
              <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-amber-100 text-amber-700">
                ✓
              </div>

              <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-sm leading-7">
                <span className="text-slate-600">این سرنخ در تاریخ</span>
                <span className="rounded-lg border border-slate-200 bg-white px-2.5 font-semibold text-slate-800">
                  {ToShamsiDate(data?.createDate)}
                </span>
                <span className="text-slate-600">توسط</span>
                <span className="rounded-lg border border-slate-200 bg-white px-2.5 font-semibold text-slate-800">
                  {data?.employee?.name || "-"}
                </span>
                <div className="text-slate-600">
                  به فرصت
                  <span
                    className="rounded-lg border border-slate-200 bg-white mx-1.5 px-2.5 font-semibold text-slate-800 cursor-pointer"
                    onClick={() => {
                      onNavigate({
                        title: `${EmployeeRoutesLabel[EmployeeRoutes.SalesOpportunityDetails]}`,
                        path: `${EmployeeRoutes.SalesOpportunity}/details/${data?.opportunityId}`,
                      });
                    }}
                  >
                    {" " + data?.title}
                  </span>{" "}
                  تبدیل شد.
                </div>
              </div>
            </div>
          </section>
        )}

        {/* Summary */}
        <section className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm">
            <p className="mb-2 text-xs font-medium text-slate-400">ارتباط</p>
            <div className="space-y-1">
              <p className="truncate text-sm font-semibold text-slate-800">
                {data?.cellPhoneNumber ||
                  data?.telephoneNumber ||
                  "تلفن ثبت نشده"}
              </p>
              <p className="truncate text-xs text-slate-500">
                {data?.emailAddress || "ایمیل ثبت نشده"}
              </p>
            </div>
          </div>

          <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm">
            <p className="mb-2 text-xs font-medium text-slate-400">وضعیت</p>
            <span
              className={`inline-flex rounded-full px-3 py-1 text-xs font-semibold ${
                data?.salesProspectsStatus?.label === "فعال"
                  ? "bg-emerald-50 text-emerald-700"
                  : data?.salesProspectsStatus?.label === "در انتظار"
                    ? "bg-amber-50 text-amber-700"
                    : "bg-slate-100 text-slate-600"
              }`}
            >
              {data?.salesProspectsStatus?.label || "-"}
            </span>
          </div>

          <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm">
            <p className="mb-2 text-xs font-medium text-slate-400">رتبه سرنخ</p>
            <p className="text-sm font-bold text-slate-800">
              {data?.rank?.label || "-"}
            </p>
          </div>

          <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm">
            <p className="mb-2 text-xs font-medium text-slate-400">
              مسئول پیگیری
            </p>
            <p className="truncate text-sm font-bold text-slate-800">
              {data?.employee?.name || "-"}
            </p>
          </div>
        </section>

        {/* Main form */}
        <form
          className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm"
          onSubmit={handleSubmit(onSubmit, onerror)}
        >
          <div className="border-b border-slate-100 bg-slate-50/80 px-5 py-2 sm:px-6">
            <h2 className="text-base font-bold text-slate-900">اطلاعات سرنخ</h2>
          </div>

          <div className="grid grid-cols-1 gap-x-6 gap-y-4 p-5 sm:grid-cols-2 sm:p-6 lg:grid-cols-3">
            <EditableField
              label="موضوع:"
              value={data?.title}
              name="title"
              control={control}
              errors={errors}
              disabled={data?.converted}
            />

            <div className="grid grid-cols-[auto_1fr] items-center gap-2">
              <div className="min-w-[76px]">
                <EditableAutocomplete
                  label="نام کامل"
                  onLoadMore={loadSalesProspectGenderOptions}
                  options={prefixOptions}
                  value={data?.personPrefix?.label}
                  name="personPrefix"
                  control={control}
                  errors={errors}
                  disabled={data?.converted}
                  getDisplayValue={(val) =>
                    data?.personPrefix?.label || String(val)
                  }
                />
              </div>
              <div className="mr-[-100px]">
                <EditableField
                  label=""
                  value={data?.targetFullName}
                  name="targetFullName"
                  control={control}
                  errors={errors}
                  disabled={data?.converted}
                />
              </div>
            </div>

            <EditableField
              label="نام سازمان:"
              value={data?.targetCompany}
              name="targetCompany"
              control={control}
              errors={errors}
              disabled={data?.converted}
            />

            <EditableField
              label="شماره تلفن همراه:"
              value={data?.cellPhoneNumber}
              name="cellPhoneNumber"
              control={control}
              errors={errors}
              disabled={data?.converted}
            />

            <EditableField
              label="شماره تلفن ثابت:"
              value={data?.telephoneNumber}
              name="telephoneNumber"
              control={control}
              errors={errors}
              disabled={data?.converted}
            />

            <EditableField
              label="آدرس ایمیل:"
              value={data?.emailAddress}
              name="emailAddress"
              control={control}
              errors={errors}
              type="email"
              disabled={data?.converted}
            />

            <EditableField
              label="آدرس:"
              value={data?.address}
              name="address"
              control={control}
              errors={errors}
              disabled={data?.converted}
            />

            <EditableAutocomplete
              options={positionOptions || []}
              label="سمت"
              value={data?.positionInOrganization}
              onLoadMore={loadPositionOptions}
              name="positionInOrganization"
              control={control}
              disabled={data?.converted}
              errors={errors}
              getDisplayValue={(val) => {
                const option = positionOptions?.find(
                  (opt) => opt.value === (val?.key ?? val),
                );
                return (
                  option?.label ||
                  (typeof data?.positionInOrganization === "object"
                    ? data.positionInOrganization.label
                    : undefined) ||
                  (typeof val === "object" ? val?.label : String(val))
                );
              }}
            />

            <EditableField
              label="آدرس وب‌سایت:"
              value={data?.webAddress}
              name="webAddress"
              control={control}
              disabled={data?.converted}
              errors={errors}
            />

            <EditableField
              label="نام بازاریاب:"
              value={data?.marketerName}
              disabled={data?.converted}
              name="marketerName"
              control={control}
              errors={errors}
            />

            <EditableField
              label="تعداد پرسنل:"
              value={data?.numberOfPersonnel}
              name="numberOfPersonnel"
              control={control}
              errors={errors}
              disabled={data?.converted}
              type="number"
            />

            <EditableAutocomplete
              label="محصول"
              value={data?.product?.id}
              name="productId"
              control={control}
              errors={errors}
              options={productsOptions}
              disabled={data?.converted}
              onLoadMore={loadProductsOptions}
              getDisplayValue={(val) => data?.product?.name || String(val)}
            />

            <EditableAutocomplete
              label="استان"
              value={data?.province?.id}
              name="province"
              control={control}
              disabled={data?.converted}
              errors={errors}
              options={provinceOptions}
              onLoadMore={loadProvinceOptions}
              getDisplayValue={(val) => data?.province?.name || String(val)}
            />

            <EditableAutocomplete
              label="شهر"
              value={data?.city?.id}
              name="iranCityId"
              disabled={data?.converted}
              control={control}
              errors={errors}
              options={cityOptions}
              getDisplayValue={(val) => data?.city?.name || String(val)}
            />

            <EditableAutocomplete
              label="منبع"
              value={data?.source?.key}
              name="source"
              control={control}
              disabled={data?.converted}
              errors={errors}
              options={sourceOptions}
              onLoadMore={loadSalesProspectSourceOptions}
            />

            <EditableAutocomplete
              label="وضعیت سرنخ"
              value={data?.salesProspectsStatus?.key}
              name="salesProspectsStatus"
              disabled={data?.converted}
              control={control}
              errors={errors}
              options={statusOptions}
              onLoadMore={loadSalesProspectStatusOptions}
              getDisplayValue={() => data?.salesProspectsStatus?.label || "-"}
            />

            <EditableAutocomplete
              label="رتبه"
              value={data?.rank?.key}
              name="rank"
              disabled={data?.converted}
              control={control}
              errors={errors}
              options={rankOptions}
              onLoadMore={loadSalesProspectRanksOptions}
              getDisplayValue={() => data?.rank?.label || "-"}
            />

            <EditableAutocomplete
              label="علت ایجاد سرنخ"
              value={data?.salesProspectCreateReason?.key}
              name="salesProspectCreateReason"
              disabled={data?.converted}
              control={control}
              errors={errors}
              options={createReasonOptions}
              onLoadMore={loadCreateProspectReason}
              getDisplayValue={() =>
                data?.salesProspectCreateReason?.label || "-"
              }
            />

            <div className="rounded-xl border border-slate-200 bg-slate-50/60 p-1.5 sm:col-span-2 lg:col-span-3">
              <div className="flex flex-col gap-3 lg:flex-row lg:items-center">
                <div className="flex items-center gap-2 lg:min-w-[250px]">
                  <FormField
                    control={control}
                    name="hasAnySoftwareYet"
                    errors={errors}
                    renderField={(field) => (
                      <FormControlLabel
                        className="!m-0"
                        control={
                          <Checkbox
                            {...field}
                            checked={Boolean(field.value)}
                            disabled={data?.converted}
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
                      renderField={() => (
                        <EditableField
                          label="نام محصول فعلی:"
                          value={data?.currentSoftwareName}
                          name="currentSoftwareName"
                          control={control}
                          errors={errors}
                          disabled={data?.converted}
                          type="text"
                        />
                      )}
                    />
                  </div>
                )}
              </div>
            </div>
          </div>

          {!data?.converted && (
            <div className="flex justify-end border-t border-slate-100 bg-slate-50/50 px-5 py-4 sm:px-6">
              <SubmitButtons
                isShowCancelBtn={false}
                disabled={data?.converted}
                loading={isLoading}
              />
            </div>
          )}
        </form>

        {/* Notes & Activities */}
        <div className="grid gap-5">
          <section className="min-w-0 overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
            <div className="border-b border-slate-100 bg-slate-50/80 px-5 pt-2">
              <h2 className="text-base font-bold text-slate-900">
                یادداشت‌های سرنخ
              </h2>
            </div>
            <div className="mt-[-16px]">
              <SalesProspectNotesProvider>
                {data && (
                  <SalesProspectNotes title="" canManage={!data.converted} />
                )}
              </SalesProspectNotesProvider>
            </div>
          </section>

          <section className="min-w-0 overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm mt-5">
            <div className="border-b border-slate-100 bg-slate-50/80 px-5 py-2">
              <h2 className="text-base font-bold text-slate-900">
                فعالیت‌های سرنخ
              </h2>
            </div>
            <div className="p-4 sm:p-5">
              {data && (
                <SalesProspectActivities
                  data={data}
                  canManage={!data.converted}
                />
              )}
            </div>
          </section>
        </div>

        {isShowConvertModal && (
          <ConvertToOpportunityModal
            onClose={() => setIsShowConvertModal(false)}
            data={data}
          />
        )}
      </div>
    </div>
  );
}
