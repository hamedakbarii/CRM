import { useEffect, useState } from "react";
import { useParams } from "react-router-dom";
import {
  getSalesProspectById,
  getSalesProspectRanksSelectList,
  getSalesProspectSourceSelectList,
  getSalesProspectStatusSelectList,
  updateSalesProspect,
} from "../../services";
import SalesProspectActivities from "./components/salesProspectActivities";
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
import {
  AutocompleteUI,
  IAutoCompleteUIOptions,
} from "@/shared/ui/autoCompleteUI";
import { IGetSalesProspectByIdResponse } from "../../services/types";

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

    // setStatusOptions((prev) =>
    //   params.PageNumber === 1 ? [...newOptions] : [...prev, ...newOptions],
    // );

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
      {/* base info */}
      <div className="w-full grid grid-cols-7 h-full rounded-sm bg-gray-50 px-4 py-2 my-3">
        <div>
          <div>
            <span className="text-gray-500">نام:</span>
            <p>{data?.targetFullName}</p>
          </div>
          <p>{data?.currentSoftwareName}</p>
        </div>

        <div className="">
          <span className="text-gray-500">تلفن:</span>
          <div>
            <p>{data?.telephoneNumber ? data?.telephoneNumber : "-"}</p>
            <p>{data?.cellPhoneNumber ? data?.cellPhoneNumber : "-"}</p>
          </div>
        </div>

        <div>
          <span className="text-gray-500">سازمان:</span>
          <p>{data?.targetCompany ? data?.targetCompany : "-"}</p>
        </div>

        <div>
          <span className="text-gray-500">ایمیل:</span>
          <p>{data?.emailAddress ? data?.emailAddress : "-"}</p>
        </div>

        <div>
          <span className="text-gray-500">وضعیت:</span>
          <p>{data?.salesProspectsStatus ? data?.salesProspectsStatus : "-"}</p>
        </div>

        <div>
          <span className="text-gray-500">رتبه:</span>
          <p>{data?.rank ? data?.rank : "-"}</p>
        </div>

        <div>
          <span className="text-gray-500">کارمند:</span>
          <p>{data?.employee?.employeeName}</p>
        </div>
      </div>

      <form
        className="rounded-md grid grid-cols-3 gap-x-10 gap-2 p-2 justify-center"
        onSubmit={handleSubmit(onSubmit)}
      >
        {/* title */}
        <div className="flex items-center gap-1">
          <p className="text-gray-500 text-sm w-36">موضوع:</p>
          <FormField
            control={control}
            name="title"
            errors={errors}
            renderField={(field) => (
              <TextFieldUI {...field} fullWidth label="" />
            )}
          />
        </div>

        {/* targetFullName */}
        <div className="flex items-center gap-1">
          <p className="text-gray-500 text-sm w-36">نام کامل :</p>
          <FormField
            control={control}
            name="targetFullName"
            errors={errors}
            renderField={(field) => (
              <TextFieldUI {...field} fullWidth label="" />
            )}
          />
        </div>

        {/* targetCompany */}
        <div className="flex items-center gap-1">
          <p className="text-gray-500 text-sm w-36">نام سازمان:</p>
          <FormField
            control={control}
            name="targetCompany"
            errors={errors}
            renderField={(field) => (
              <TextFieldUI {...field} fullWidth label="" />
            )}
          />
        </div>

        {/* cellPhoneNumber */}
        <div className="flex items-center gap-1">
          <p className="text-gray-500 text-sm w-36">شماره تلفن همراه:</p>
          <FormField
            control={control}
            name="cellPhoneNumber"
            errors={errors}
            renderField={(field) => (
              <TextFieldUI {...field} fullWidth label="" />
            )}
          />
        </div>

        {/* telephoneNumber */}
        <div className="flex items-center gap-1">
          <p className="text-gray-500 text-sm w-36">شماره تلفن ثابت:</p>
          <FormField
            control={control}
            name="telephoneNumber"
            errors={errors}
            renderField={(field) => (
              <TextFieldUI {...field} fullWidth label="" />
            )}
          />
        </div>

        {/* email */}
        <div className="flex items-center gap-1">
          <p className="text-gray-500 text-sm w-36">آدرس ایمیل:</p>
          <FormField
            control={control}
            name="emailAddress"
            errors={errors}
            renderField={(field) => (
              <TextFieldUI {...field} fullWidth label="" type="email" />
            )}
          />
        </div>

        {/* address */}
        <div className="flex items-center gap-1">
          <p className="text-gray-500 text-sm w-36">آدرس:</p>
          <FormField
            control={control}
            name="address"
            errors={errors}
            renderField={(field) => (
              <TextFieldUI {...field} fullWidth label="" />
            )}
          />
        </div>

        {/* post */}
        <div className="flex items-center gap-1">
          <p className="text-gray-500 text-sm w-36">سمت:</p>
          <FormField
            control={control}
            name="post"
            errors={errors}
            renderField={(field) => (
              <TextFieldUI {...field} fullWidth label="" />
            )}
          />
        </div>

        {/* website */}
        <div className="flex items-center gap-1">
          <p className="text-gray-500 text-sm w-36">آدرس وبسایت:</p>
          <FormField
            control={control}
            name="webAddress"
            errors={errors}
            renderField={(field) => (
              <TextFieldUI {...field} fullWidth label="" />
            )}
          />
        </div>

        {/* marketerName */}
        <div className="flex items-center gap-1">
          <p className="text-gray-500 text-sm w-36">نام بازاریاب:</p>
          <FormField
            control={control}
            name="marketerName"
            errors={errors}
            renderField={(field) => (
              <TextFieldUI {...field} fullWidth label="" />
            )}
          />
        </div>

        {/* personel count */}
        <div className="flex items-center gap-1">
          <p className="text-gray-500 text-sm w-36">تعداد پرسنل:</p>
          <FormField
            control={control}
            name="numberOfPersonnel"
            errors={errors}
            renderField={(field) => (
              <TextFieldUI {...field} fullWidth label="" type="number" />
            )}
          />
        </div>

        {/* product */}
        <div className="flex items-center gap-1">
          <p className="text-gray-500 text-sm w-36">محصول:</p>
          <div className="!space-y-1 w-full">
            <FormField
              control={control}
              name="productId"
              errors={errors}
              renderField={(field) => (
                <AutocompleteUI
                  {...field}
                  value={
                    productsOptions.find((x) => x.value === field.value) ?? null
                  }
                  selectOption={productsOptions}
                  label=""
                  onLoadMore={loadProductsOptions}
                />
              )}
            />
          </div>
        </div>

        {/* source */}
        <div className="flex items-center gap-1">
          <p className="text-gray-500 text-sm w-36">منبع:</p>
          <div className="!space-y-1 w-full">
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
                  label=""
                  onLoadMore={loadSalesProspectSourceOptions}
                />
              )}
            />
          </div>
        </div>

        {/* salesProspectStatus */}
        <div className="flex items-center gap-1">
          <p className="text-gray-500 text-sm w-36">وضعیت سرنخ:</p>
          <div className="!space-y-1 w-full">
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
                  label=""
                  onLoadMore={loadSalesProspectStatusOptions}
                />
              )}
            />
          </div>
        </div>

        {/* employee */}
        <div className="flex items-center gap-1">
          <p className="text-gray-500 text-sm w-36">نام کارمند:</p>
          <FormField
            control={control}
            name="employeeId"
            errors={errors}
            renderField={(field) => (
              <AutocompleteUI
                {...field}
                fullWidth
                label="کارمند"
                value={
                  employeeOptions.find((x) => x.value === field.value) ?? null
                }
                selectOption={employeeOptions}
                onLoadMore={loadEmployeeOptions}
              />
            )}
          />
        </div>

        {/* rank */}
        <div className="flex items-center gap-1">
          <p className="text-gray-500 text-sm w-36">رتبه:</p>
          <div className="w-full">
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
                  label=""
                  onLoadMore={loadSalesProspectRanksOptions}
                />
              )}
            />
          </div>
        </div>

        {/* currentSoftware */}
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

      <div className="flex flex-col gap-10 my-10">
        {data && <SalesProspectActivities data={data} />}
        {data && <SalesProspectNotes title="یادداشت های سرنخ" data={data} />}
      </div>
    </div>
  );
}
