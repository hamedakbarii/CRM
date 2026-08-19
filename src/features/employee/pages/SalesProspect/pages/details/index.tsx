import { useEffect, useState } from "react";
import { useParams } from "react-router-dom";
import {
  getSalesProspectById,
  getSalesProspectRanksSelectList,
  getSalesProspectSourceSelectList,
  getSalesProspectStatusSelectList,
  updateSalesProspect,
} from "../../services";
import SalesProspectActivities from "./components/salesProspectActivities/ui";
import SalesProspectNotes from "./components/salesProspectNotes";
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
  getEmployeeSelectList,
  getProductsSelectList,
} from "@/shared/services";
import { IAutoCompleteUIOptions } from "@/shared/ui/autoCompleteUI";
import { IGetSalesProspectByIdResponse } from "../../services/types";
import { EditableField } from "./components/editableField";
import { EditableAutocomplete } from "./components/EditableAutocomplete";
import { ButtonUI } from "@/shared/ui/buttonUI";
import ConvertToOpportunityModal from "./components/convertToOpportunityModal";
import { SalesProspectActivitiesProvider } from "./components/salesProspectActivities/ui/context";

type IFormValues = z.input<typeof AddSalesProspectSchema>;
type IFormOutput = z.infer<typeof AddSalesProspectSchema>;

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
  const [employeeOptions, setEmployeeOptions] = useState<
    IAutoCompleteUIOptions<string, number>[]
  >([]);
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
    post: source?.post ?? "",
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

    console.log("data", data);

    if (!data) return;

    const newOptions = data.map((d) => ({
      label: d.label,
      value: d.key,
    }));

    // setRankOptions((prev) =>
    //   params.PageNumber === 1 ? [...newOptions] : [...prev, ...newOptions],
    // );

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

  useEffect(() => {
    const getById = async () => {
      if (!id) return;

      setIsLoading(true);
      try {
        const response = await getSalesProspectById(Number(id));
        setData(response?.data);
        const item = response.data;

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
          post: values.post,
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
          values,
        },
        { signal },
      );
      return response;
    },
  );

  const hasAnySoftware = watch("hasAnySoftwareYet");

  if (isLoading) {
    return (
      <div>
        <p>loading...</p>
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-2 p-2 h-full overflow-auto">
      {/* toggle button */}
      <div>
        <ButtonUI
          className="text-white! bg-gray-700!"
          onClick={() => setIsShowConvertModal(true)}
        >
          تبدیل به فرصت
        </ButtonUI>
      </div>

      {/* base info */}
      <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4 my-4">
        <div className="bg-white rounded-lg border border-gray-200 p-3 hover:border-blue-400 transition-colors col-span-1">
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

        <div className="bg-white rounded-lg border border-gray-200 p-3 hover:border-blue-400 transition-colors">
          <p className="text-xs text-gray-400 font-medium mb-1">تلفن</p>
          <p className="text-sm font-medium text-gray-800">
            {data?.telephoneNumber || "-"}
          </p>
          <p className="text-xs text-gray-500 mt-1">
            {data?.cellPhoneNumber || "-"}
          </p>
        </div>

        <div className="bg-white rounded-lg border border-gray-200 p-3 hover:border-blue-400 transition-colors">
          <p className="text-xs text-gray-400 font-medium mb-1">ایمیل</p>
          <p className="text-sm font-medium text-gray-800 truncate">
            {data?.emailAddress || "-"}
          </p>
        </div>

        <div className="bg-white rounded-lg border border-gray-200 p-3 hover:border-blue-400 transition-colors">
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

        <div className="bg-white rounded-lg border border-gray-200 p-3 hover:border-blue-400 transition-colors">
          <p className="text-xs text-gray-400 font-medium mb-1">رتبه</p>
          <p className="text-sm font-medium text-gray-800">
            {data?.rank?.label || "-"}
          </p>
        </div>

        <div className="bg-white rounded-lg border border-gray-200 p-3 hover:border-blue-400 transition-colors">
          <p className="text-xs text-gray-400 font-medium mb-1">کارمند</p>
          <p className="text-sm font-medium text-gray-800">
            {data?.employee?.employeeName || "-"}
          </p>
        </div>
      </div>

      <form
        className="rounded-md grid grid-cols-3 gap-x-10 gap-2 p-2 justify-center"
        onSubmit={handleSubmit(onSubmit)}
      >
        <EditableField
          label="موضوع"
          value={data?.title}
          name="title"
          control={control}
          errors={errors}
        />

        <EditableField
          label="نام کامل"
          value={data?.targetFullName}
          name="targetFullName"
          control={control}
          errors={errors}
        />

        <EditableField
          label="نام سازمان"
          value={data?.targetCompany}
          name="targetCompany"
          control={control}
          errors={errors}
        />

        <EditableField
          label="شماره تلفن همراه"
          value={data?.cellPhoneNumber}
          name="cellPhoneNumber"
          control={control}
          errors={errors}
        />

        <EditableField
          label="شماره تلفن ثابت"
          value={data?.telephoneNumber}
          name="telephoneNumber"
          control={control}
          errors={errors}
        />

        <EditableField
          label="آدرس ایمیل"
          value={data?.emailAddress}
          name="emailAddress"
          control={control}
          errors={errors}
          type="email"
        />

        <EditableField
          label="آدرس"
          value={data?.address}
          name="address"
          control={control}
          errors={errors}
        />

        <EditableField
          label="سمت"
          value={data?.post}
          name="post"
          control={control}
          errors={errors}
        />

        <EditableField
          label="آدرس وبسایت"
          value={data?.webAddress}
          name="webAddress"
          control={control}
          errors={errors}
        />

        <EditableField
          label="نام بازاریاب"
          value={data?.marketerName}
          name="marketerName"
          control={control}
          errors={errors}
        />

        <EditableField
          label="تعداد پرسنل"
          value={data?.numberOfPersonnel}
          name="numberOfPersonnel"
          control={control}
          errors={errors}
          type="number"
        />

        <EditableAutocomplete
          label="محصول"
          value={data?.product?.id}
          name="productId"
          control={control}
          errors={errors}
          options={productsOptions}
          onLoadMore={loadProductsOptions}
          getDisplayValue={(val) => {
            return data?.product?.name || String(val);
          }}
        />

        <EditableAutocomplete
          label="منبع"
          value={data?.source?.key}
          name="source"
          control={control}
          errors={errors}
          options={sourceOptions}
          onLoadMore={loadSalesProspectSourceOptions}
        />

        <EditableAutocomplete
          label="وضعیت سرنخ"
          value={data?.salesProspectsStatus?.label}
          name="salesProspectsStatus"
          control={control}
          errors={errors}
          options={statusOptions}
          onLoadMore={loadSalesProspectStatusOptions}
        />

        <EditableAutocomplete
          label="نام کارمند"
          value={data?.employee?.employeeId}
          name="employeeId"
          control={control}
          errors={errors}
          options={employeeOptions}
          onLoadMore={loadEmployeeOptions}
          getDisplayValue={(val) => data?.employee?.employeeName || String(val)}
        />

        <EditableAutocomplete
          label="رتبه"
          value={data?.rank?.label}
          name="rank"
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
                    <Checkbox {...field} checked={Boolean(field.value)} />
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

        <div className="flex justify-center items-center w-full col-span-3">
          <SubmitButtons isShowCancelBtn={false} submitLabel="ویرایش" />
        </div>
      </form>

      <div className="flex flex-col gap-10 my-10 mx-5">
        <SalesProspectActivitiesProvider>
          {data && <SalesProspectActivities data={data} />}
        </SalesProspectActivitiesProvider>

        {data && <SalesProspectNotes title="یادداشت های سرنخ" data={data} />}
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
