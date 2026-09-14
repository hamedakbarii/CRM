import { useCallback, useEffect, useState } from "react";
import { useParams } from "react-router-dom";
import {
  getSalesProspectById,
  getSalesProspectPrefixSelectList,
  getSalesProspectRanksSelectList,
  getSalesProspectSourceSelectList,
  getSalesProspectStatusSelectList,
  updateSalesProspect,
} from "../../services";
import SalesProspectActivities from "./components/salesProspectActivities/ui";
import SalesProspectNotes from "./components/salesProspectNotes/ui";
import { SubmitButtons } from "@/shared/ui/submitButtons";
import { FormField } from "@/shared/ui/formField";
import { useForm } from "react-hook-form";
import { TextFieldUI } from "@/shared/ui/textFieldUI";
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
import { EditableAutocomplete } from "./components/editableAutocomplete";

type IFormValues = z.input<typeof AddSalesProspectSchema>;
type IFormOutput = z.infer<typeof AddSalesProspectSchema>;

interface IProvinceOption extends IAutoCompleteUIOptions<string, number> {
  cities?: Array<{ id: number; name: string }>;
}

export default function SalesProspectDetails() {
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
    positionInOrganization: source?.positionInOrganization ?? undefined,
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
    salesProspectPrefix: source?.salesProspectPrefix ?? undefined,
    iranCityId: source?.city?.id ?? source?.iranCityId ?? undefined,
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

  useEffect(() => {
    if (data) {
      reset(buildDefaultValues(data));
    }
  }, [data, reset]);

  const { onSubmit } = useAbortableCall(
    async (values: IFormOutput, { signal }) => {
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
          salesProspectPrefix: values.salesProspectPrefix,
        },
        { signal },
      );

      toast.success(response?.data as any);
      return response;
    },
  );

  const onerror = (formErrors: unknown) => {
    console.error("SALES_PROSPECT_FORM_VALIDATION_ERROR", formErrors);
    const firstError = Object.values(formErrors as Record<string, any>)[0];
    toast.error(firstError?.message || "اطلاعات فرم معتبر نیست");
  };

  const hasAnySoftware = watch("hasAnySoftwareYet");

  if (isLoading) {
    return (
      <div>
        <p>loading...</p>
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-2 p-4 min-h-full relative">
      {/* toggle button */}
      {!data?.converted && (
        <div className="flex justify-end">
          <ButtonUI
            className="text-white! bg-gray-700! disabled:bg-gray-400!"
            onClick={() => setIsShowConvertModal(true)}
          >
            تبدیل به فرصت فروش
          </ButtonUI>
        </div>
      )}

      {data?.converted && (
        <div className="flex justify-center items-center gap-3 p-3 mt-4 bg-red-50 border border-red-200 rounded-lg shadow-sm">
          <span className="text-gray-700 text-sm font-medium">
            این سر نخ در تاریخ
          </span>
          <span className="text-gray-900 text-sm font-semibold bg-white px-2 py-0.5 rounded border border-gray-200">
            {ToShamsiDate(data?.createDate)}
          </span>
          <span className="text-gray-700 text-sm font-medium">توسط</span>
          <span className="text-gray-900 text-sm font-semibold bg-white px-2 py-0.5 rounded border border-gray-200">
            {data?.employee?.name}
          </span>
          <span className="text-gray-700 text-sm font-medium">
            به فرصت تبدیل شد
          </span>
          <span className="text-xs text-green-600 bg-green-100 px-2 py-0.5 rounded-full">
            ✅ تبدیل شده
          </span>
        </div>
      )}

      {/* base info */}
      <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-4 my-4">
        <div className="bg-white rounded-lg border border-gray-200 p-3 transition-colors col-span-1">
          <p className="text-xs text-gray-400 font-medium mb-1">نام</p>
          <p className="text-sm font-medium text-gray-800">
            {data?.targetFullName || "-"}
          </p>
          <p className="text-xs text-gray-500 mt-1">
            {data?.currentSoftwareName || "-"}
          </p>
          <p className="text-sm font-medium text-gray-800">
            {data?.targetCompany || "-"}
          </p>
        </div>

        <div className="flex flex-col justify-between bg-white rounded-lg border border-gray-200 p-3 transition-colors col-span-1">
          <div className="flex gap-2">
            <p className="text-xs text-gray-400 font-medium mb-1 w-10">تلفن</p>
            <div className="flex flex-col">
              <p className="text-sm font-medium text-gray-800">
                {data?.telephoneNumber || "-"}
              </p>
              <p className="text-sm text-gray-500 mt-1">
                {data?.cellPhoneNumber || "-"}
              </p>
            </div>
          </div>

          <div className="flex gap-2">
            <p className="text-xs text-gray-400 font-medium mb-1 w-10">ایمیل</p>
            <p className="text-sm font-medium text-gray-800 truncate">
              {data?.emailAddress || "-"}
            </p>
          </div>
        </div>

        <div className="bg-white rounded-lg border border-gray-200 p-3 transition-colors">
          <p className="text-xs text-gray-400 font-medium mb-1">وضعیت</p>
          <span
            className={`inline-block px-2 py-0.5 rounded text-xs font-medium ${
              data?.salesProspectsStatus?.label === "فعال"
                ? "bg-green-100 text-green-700"
                : data?.salesProspectsStatus?.label === "در انتظار"
                  ? "bg-yellow-100 text-yellow-700"
                  : "bg-gray-100 text-gray-600"
            }`}
          >
            {data?.salesProspectsStatus?.label || "-"}
          </span>
        </div>

        <div className="bg-white rounded-lg border border-gray-200 p-3 transition-colors">
          <p className="text-xs text-gray-400 font-medium mb-1">رتبه</p>
          <p className="text-sm font-medium text-gray-800">
            {data?.rank?.label || "-"}
          </p>
        </div>

        <div className="bg-white rounded-lg border border-gray-200 p-3 transition-colors">
          <p className="text-xs text-gray-400 font-medium mb-1">کارمند</p>
          <p className="text-sm font-medium text-gray-800">
            {data?.employee?.name || "-"}
          </p>
        </div>
      </div>

      <form
        className="rounded-md grid grid-cols-3 gap-x-10 gap-2 p-2 justify-center"
        onSubmit={handleSubmit(onSubmit, onerror)}
      >
        <EditableField
          label="موضوع"
          value={data?.title}
          name="title"
          control={control}
          errors={errors}
          disabled={data?.converted}
        />

        <div className="w-full flex items-center">
          <div className="">
            <EditableAutocomplete
              label="نام کامل"
              onLoadMore={loadSalesProspectGenderOptions}
              options={prefixOptions}
              value={data?.gender}
              name="salesProspectPrefix"
              control={control}
              errors={errors}
              disabled={data?.converted}
            />
          </div>

          <div className="w-full mr-[-100px]">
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
          options={positionOptions!}
          label="سمت"
          value={data?.positionInOrganization}
          onLoadMore={loadPositionOptions}
          name="positionInOrganization"
          control={control}
          disabled={data?.converted}
          errors={errors}
          getDisplayValue={(val) => {
            const option = positionOptions?.find((opt) => opt.key === val);
            return option?.label || String(val);
          }}
        />

        <EditableField
          label="آدرس وبسایت:"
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
          getDisplayValue={(val) => {
            return data?.product?.name || String(val);
          }}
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
          getDisplayValue={(val) => {
            return data?.province?.name || String(val);
          }}
        />

        <EditableAutocomplete
          label="شهر"
          value={data?.city?.id}
          name="iranCityId"
          disabled={data?.converted}
          control={control}
          errors={errors}
          options={cityOptions}
          getDisplayValue={(val) => {
            return data?.city?.name || String(val);
          }}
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
          value={data?.salesProspectsStatus?.label}
          name="salesProspectsStatus"
          disabled={data?.converted}
          control={control}
          errors={errors}
          options={statusOptions}
          onLoadMore={loadSalesProspectStatusOptions}
        />

        <EditableAutocomplete
          label="رتبه"
          value={data?.rank?.label}
          name="rank"
          disabled={data?.converted}
          control={control}
          errors={errors}
          options={rankOptions}
          onLoadMore={loadSalesProspectRanksOptions}
        />

        <div className="w-full flex">
          <div className="w-64 flex items-center gap-1">
            <p className="text-gray-500 text-sm">آیا نرم‌افزار فعلی دارد؟</p>
            <FormField
              control={control}
              name="hasAnySoftwareYet"
              errors={errors}
              renderField={(field) => (
                <FormControlLabel
                  control={
                    <Checkbox
                      {...field}
                      checked={Boolean(field.value)}
                      disabled={data?.converted}
                    />
                  }
                  label=""
                />
              )}
            />
          </div>

          {hasAnySoftware === true && (
            <div className="w-full flex items-center gap-1">
              <p className="text-gray-500 text-sm w-36">نام نرم افزار فعلی:</p>
              <FormField
                control={control}
                name="currentSoftwareName"
                errors={errors}
                renderField={(field) => (
                  <TextFieldUI {...field} fullWidth label="" />
                )}
              />
            </div>
          )}
        </div>

        {!data?.converted && (
          <div className="flex justify-center items-center w-full col-span-3">
            <SubmitButtons isShowCancelBtn={false} disabled={data?.converted} />
          </div>
        )}
      </form>

      <div className="flex flex-col gap-10 my-10 mx-5">
        <SalesProspectNotesProvider>
          {data && (
            <SalesProspectNotes
              title="یادداشت های سرنخ"
              canManage={!data.converted}
            />
          )}
        </SalesProspectNotesProvider>

        {data && (
          <SalesProspectActivities data={data} canManage={!data.converted} />
        )}
      </div>

      {isShowConvertModal && (
        <ConvertToOpportunityModal
          onClose={() => setIsShowConvertModal(false)}
          data={data}
        />
      )}
    </div>
  );
}
