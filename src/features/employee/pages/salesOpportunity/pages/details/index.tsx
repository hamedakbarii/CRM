// SalesOpportunityDetails.tsx
import { useCallback, useEffect, useState } from "react";
import { useParams } from "react-router-dom";
import {
  getSalesOpportunityAccounts,
  getSalesOpportunityById,
  getSourcesSelectList,
  getStagesSelectList,
  returnToProspect,
  updateSalesOpportunity,
} from "../../services";
import { useForm } from "react-hook-form";
import { SubmitButtons } from "@/shared/ui/submitButtons";
import { EditableField } from "../../../SalesProspect/pages/details/components/editableField";
import { IAutoCompleteUIOptions } from "@/shared/ui/autoCompleteUI";
import { getEmployeeSelectList } from "@/shared/services";
import { ILoadMoreParams } from "@/shared/constants/types";
import SalesOpportunityActivity from "./components/salesOpportunityActivity/ui";
import { ISalesOpportunityDetails } from "../../ui/context/interface";
import SalesOpportunityContacts from "./components/salesOpportunityContacts/ui";
import SalesOpportunityStages from "../../ui/components/SalesOpportunityStages";
import { useTabCtx } from "@/app/providers/tabProvider/hooks";
import SalesOpportunityNotes from "./components/salesOpportunityNotes/ui";
import { EditableDatePicker } from "@/shared/ui/datePicker/EditableDatePicker";
import { toPersianDigits } from "@/shared/lib/helper/dateTimeHelper";
import { ButtonUI } from "@/shared/ui/buttonUI";
import { DialogUI } from "@/shared/ui/dialogUI";
import toast from "react-hot-toast";
import { EditableAutocomplete } from "../../../SalesProspect/pages/details/components/EditableAutocomplete";
import ReasonsModal from "./components/reasonsModal";
import { cn } from "@/shared/lib";
import ProductsAndServicesOpportunity from "./components/productsAndServices/ui";
import ProformaInvoiceModal from "./components/productsAndServices/ui/components/proformaInvoiceModal";
import { getProformaFactorFile } from "./components/productsAndServices/services";
import { useProductsAndServicesOpportunityCtx } from "./components/productsAndServices/ui/context/hooks";
import Loading from "@/shared/ui/loading";

interface SalesOpportunityForm {
  title: string;
  salesDate?: string | Date;
  salesProbability: number;
  amount?: number;
  opportunityAccountId?: number;
  salesOpportunityStage: number;
  employeeId?: number;
  salesOpportunitySource: number;
  nextStep: string;
  prospectId: number;
  opportunityAccountName: string;
  reasonsOfUnsuccessfulSale: any;
  reasonOfUnsuccessfulSalesIds: number[];
  employeeName: string;
  converted: boolean;
  lastUpdateActivityDate: string;
  createDate: string;
}

const LOST_STAGE_ID = 6;
const WON_STAGE_ID = 5;

const pickPdfBase64 = (payload: any): string => {
  if (!payload) return "";
  if (typeof payload === "string") return payload;

  const candidates = [
    payload?.data?.data,
    payload?.data,
    payload?.value?.data,
    payload?.value,
  ];

  for (const candidate of candidates) {
    if (typeof candidate === "string" && candidate.trim()) return candidate;
  }

  return "";
};

const createPdfUrl = (payload: string) => {
  const trimmed = payload.trim();

  if (trimmed.startsWith("%PDF")) {
    return URL.createObjectURL(new Blob([trimmed], { type: "application/pdf" }));
  }

  const base64Marker = trimmed.indexOf("base64,");
  const rawBase64 =
    base64Marker >= 0 ? trimmed.slice(base64Marker + 7) : trimmed;
  const normalizedBase64 = rawBase64
    .replace(/^data:[^,]*,/i, "")
    .replace(/\s/g, "")
    .replace(/-/g, "+")
    .replace(/_/g, "/");
  const binary = window.atob(normalizedBase64);
  const bytes = Uint8Array.from(binary, (character) => character.charCodeAt(0));

  return URL.createObjectURL(new Blob([bytes], { type: "application/pdf" }));
};

export default function SalesOpportunityDetails() {
  const {
    handlers: { onCloseTab },
  } = useTabCtx();

  const {
    states: { products, proformaInvoiceFile, proformaInvoiceId, isDirty },
    actions: { setProducts },
    handlers: { getTemporaryProformaInvoiceData },
  } = useProductsAndServicesOpportunityCtx();

  const [data, setData] = useState<ISalesOpportunityDetails>();
  const [employeeOptions, setEmployeeOptions] = useState<
    IAutoCompleteUIOptions<string, number>[]
  >([]);
  const [accountsOptions, setAccountsOptions] = useState<
    IAutoCompleteUIOptions<string, number>[]
  >([]);
  const [stagesOptions, setStagesOptions] = useState<
    IAutoCompleteUIOptions<string, number>[]
  >([]);
  const [sourcesOptions, setSourcesOptions] = useState<
    IAutoCompleteUIOptions<string, number>[]
  >([]);

  const params = useParams();
  const id = params.id;

  const {
    control,
    formState: { errors },
    handleSubmit,
    setValue,
    reset,
    watch,
  } = useForm<SalesOpportunityForm>({
    defaultValues: {
      title: "",
      salesDate: undefined,
      salesProbability: 0,
      amount: undefined,
      opportunityAccountId: undefined,
      salesOpportunityStage: 0,
      employeeId: undefined,
      salesOpportunitySource: 0,
      nextStep: "",
      prospectId: undefined,
      opportunityAccountName: "",
      reasonsOfUnsuccessfulSale: undefined,
      reasonOfUnsuccessfulSalesIds: [],
      employeeName: "",
      converted: false,
      lastUpdateActivityDate: "",
      createDate: "",
    },
  });

  const currentStage = watch("salesOpportunityStage");
  const isLost = currentStage === LOST_STAGE_ID;
  const isWon = currentStage === WON_STAGE_ID;

  const [isShowReturnModal, setIsShowReturnModal] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [isShowReasonsModal, setIsShowReasonsModal] = useState(false);
  const [pendingStageId, setPendingStageId] = useState<number | null>(null);
  const [showProformaInvoiceModal, setShowProformaInvoiceModal] =
    useState(false);
  const [showProformaPreview, setShowProformaPreview] = useState(false);
  const [proformaPreviewUrl, setProformaPreviewUrl] = useState<string | null>(
    null,
  );
  const [isProformaLoading, setIsProformaLoading] = useState(false);

  const hasProformaInvoice = !!proformaInvoiceId || !!proformaInvoiceFile;

  const openProformaPreview = async () => {
    if (!hasProformaInvoice) return;

    setIsProformaLoading(true);
    try {
      let base64 = typeof proformaInvoiceFile === "string" ? proformaInvoiceFile : "";

      if (proformaInvoiceId) {
        try {
          const fileRes = await getProformaFactorFile(proformaInvoiceId);
          base64 = pickPdfBase64(fileRes) || base64;
        } catch (fileError) {
          console.error("Unable to get proforma invoice file:", fileError);
        }
      }

      if (!base64) {
        toast.error("پیش‌فاکتور یافت نشد");
        return;
      }

      setProformaPreviewUrl(createPdfUrl(base64));
      setShowProformaPreview(true);
    } catch (error) {
      console.error("Unable to preview proforma invoice:", error);
      toast.error("نمایش پیش‌فاکتور با خطا مواجه شد");
    } finally {
      setIsProformaLoading(false);
    }
  };

  const fetchData = async () => {
    if (!id) return;

    setIsLoading(true);
    try {
      const response = await getSalesOpportunityById(id);
      setData(response?.data);
    } catch (err) {
      console.log(err);
    } finally {
      setIsLoading(false);
    }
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

  const loadStagesOptions = async (
    params: ILoadMoreParams,
    signal?: AbortSignal,
  ) => {
    const { data } = await getStagesSelectList(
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

    setStagesOptions((prev) => {
      const merged =
        params.PageNumber === 1 ? newOptions : [...prev, ...newOptions];

      return merged.filter(
        (item, index, self) =>
          index === self.findIndex((x) => x.value === item.value),
      );
    });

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

  const handleProductsTotalChange = useCallback(
    (total: number) => {
      setValue("amount", total, {
        shouldDirty: true,
        shouldValidate: true,
      });
    },
    [setValue],
  );

  const handleProductsChange = useCallback((nextProducts: any[]) => {
    setProducts(Array.isArray(nextProducts) ? nextProducts : []);
  }, []);

  const returnToProspectHandler = async () => {
    if (!id) return;

    const response = await returnToProspect(+id);
    toast.success(response.data);
    setIsShowReturnModal(false);
    const path = `${location.pathname}${location.search}`;
    onCloseTab(path);
  };

  const onSubmit = async (values: any) => {
    if (!id) return;

    const path = location.pathname;

    const payload = {
      title: values?.title,
      salesDate: values?.salesDate,
      amount: values?.amount,
      opportunityAccountId: values?.opportunityAccountId,
      salesProspectId: values?.salesProspectId,
      salesOpportunityStage: values?.salesOpportunityStage,
      reasonOfUnsuccessfulSalesIds: values?.reasonOfUnsuccessfulSalesIds ?? [],
      employeeId: values?.employeeId,
      salesOpportunitySource: values?.salesOpportunitySource,
      nextStep: values?.nextStep,
    };

    try {
      await updateSalesOpportunity(id, payload as any);

      await fetchData();
      onCloseTab(path);
    } catch (err) {
      console.log("Error updating opportunity:", err);
    }
  };

  const handleStageChange = (stageId: number) => {
    if (stageId === LOST_STAGE_ID) {
      setPendingStageId(stageId);
      setIsShowReasonsModal(true);
      return;
    }

    setValue("salesOpportunityStage", stageId, {
      shouldDirty: true,
      shouldValidate: true,
    });
  };

  const handleReasonsSuccess = (selectedIds: number[]) => {
    setValue("reasonOfUnsuccessfulSalesIds", selectedIds, {
      shouldDirty: true,
      shouldValidate: true,
    });
    if (pendingStageId !== null) {
      setValue("salesOpportunityStage", pendingStageId, {
        shouldDirty: true,
        shouldValidate: true,
      });
    }
    setIsShowReasonsModal(false);
    setPendingStageId(null);
  };

  const handleReasonsClose = () => {
    setIsShowReasonsModal(false);
    setPendingStageId(null);
  };

  useEffect(() => {
    if (!data) return;

    reset({
      title: data.title ?? "",
      salesDate: data.salesDate ?? undefined,
      salesProbability: data.salesProbability ?? 0,
      amount: data.amount ?? undefined,
      opportunityAccountId: data.opportunityAccountId ?? undefined,
      salesOpportunityStage: data.salesOpportunityStage ?? 0,
      employeeId: data.employeeId ?? undefined,
      salesOpportunitySource: data.salesOpportunitySource ?? 0,
      nextStep: data.nextStep ?? "",
      reasonOfUnsuccessfulSalesIds:
        data.reasonsOfUnsuccessfulSale?.map((reason) => reason.id) ?? [],
    });
  }, [data, reset]);

  useEffect(() => {
    fetchData();
    loadStagesOptions({});
    loadSourcesOptions({});
    getTemporaryProformaInvoiceData();
  }, []);

  useEffect(() => {
    const stage = watch("salesOpportunityStage");

    const probabilityMap: Record<number, number> = {
      1: 20,
      2: 40,
      3: 60,
      4: 80,
      5: 100,
      [LOST_STAGE_ID]: 0,
    };

    const probability = probabilityMap[stage] || 0;

    setValue("salesProbability", probability, {
      shouldDirty: true,
      shouldValidate: true,
    });
  }, [watch("salesOpportunityStage")]);

  useEffect(() => {
    if (!proformaPreviewUrl) return;
    return () => URL.revokeObjectURL(proformaPreviewUrl);
  }, [proformaPreviewUrl]);

  if (isLoading) {
    return <Loading label="در حال دریافت اطلاعات فرصت فروش..." />;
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
                    {data?.title || "فرصت فروش"}
                  </h1>

                  {data?.prospectId != null && (
                    <span className="inline-flex items-center gap-1 rounded-full bg-sky-50 px-2.5 py-1 text-xs font-semibold text-sky-700 ring-1 ring-inset ring-sky-200">
                      <span className="h-1.5 w-1.5 rounded-full bg-sky-500" />
                      برگرفته از سرنخ
                    </span>
                  )}

                  {isLost && (
                    <span className="inline-flex items-center gap-1 rounded-full bg-red-50 px-2.5 py-1 text-xs font-semibold text-red-700 ring-1 ring-inset ring-red-200">
                      <span className="h-1.5 w-1.5 rounded-full bg-red-500" />
                      ناموفق
                    </span>
                  )}

                  {isWon && (
                    <span className="inline-flex items-center gap-1 rounded-full bg-emerald-50 px-2.5 py-1 text-xs font-semibold text-emerald-700 ring-1 ring-inset ring-emerald-200">
                      <span className="h-1.5 w-1.5 rounded-full bg-emerald-500" />
                      موفق
                    </span>
                  )}
                </div>

                <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-sm text-slate-500">
                  <span>{data?.opportunityAccountName || "حساب ثبت نشده"}</span>
                  {data?.employeeName && (
                    <>
                      <span className="hidden sm:inline">•</span>
                      <span className="truncate">{data.employeeName}</span>
                    </>
                  )}
                </div>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              {isLost && (
                <ButtonUI
                  className="!min-h-10 !rounded-xl !bg-amber-500 !px-5 !text-white shadow-sm transition-all hover:!bg-amber-600 hover:shadow-md"
                  onClick={() => setIsShowReasonsModal(true)}
                >
                  مشاهده دلایل ناموفق
                </ButtonUI>
              )}

              {data?.prospectId != null && (
                <ButtonUI
                  className="!min-h-10 !rounded-xl !bg-slate-900 !px-5 !text-white shadow-sm transition-all hover:!bg-slate-800 hover:shadow-md"
                  onClick={() => setIsShowReturnModal(true)}
                >
                  بازگشت به سرنخ
                </ButtonUI>
              )}
            </div>
          </div>
        </section>

        {/* Summary */}
        <section className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5">
          <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm">
            <p className="mb-2 text-xs font-medium text-slate-400">موضوع</p>
            <p className="truncate text-sm font-bold text-slate-800">
              {data?.title || "-"}
            </p>
          </div>

          <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm">
            <p className="mb-2 text-xs font-medium text-slate-400">حساب فرصت</p>
            <p className="truncate text-sm font-semibold text-slate-800">
              {data?.opportunityAccountName || "ثبت نشده"}
            </p>
          </div>

          <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm">
            <p className="mb-2 text-xs font-medium text-slate-400">
              احتمال فروش
            </p>
            <div className="flex items-center gap-2">
              <span className="text-sm font-bold text-slate-800">
                {toPersianDigits(watch("salesProbability") || 0)}٪
              </span>
              <div className="h-1.5 w-full max-w-[100px] overflow-hidden rounded-full bg-slate-100">
                <div
                  className={cn(
                    "h-full rounded-full transition-all",
                    isLost ? "bg-red-500" : "bg-emerald-500",
                  )}
                  style={{ width: `${watch("salesProbability") || 0}%` }}
                />
              </div>
            </div>
          </div>

          <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm">
            <p className="mb-2 text-xs font-medium text-slate-400">مبلغ</p>
            <p className="text-sm font-bold text-slate-800">
              {data?.amount
                ? toPersianDigits(Number(data.amount).toLocaleString("fa-IR"))
                : "-"}
            </p>
          </div>

          <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm">
            <p className="mb-2 text-xs font-medium text-slate-400">
              مسئول پیگیری
            </p>
            <p className="truncate text-sm font-bold text-slate-800">
              {data?.employeeName || "-"}
            </p>
          </div>
        </section>

        {/* Stages */}
        <section className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
          <div className="border-b border-slate-100 bg-slate-50/80 px-5 py-2 sm:px-6">
            <h2 className="text-base font-bold text-slate-900">
              مراحل فرصت فروش
            </h2>
          </div>
          <div className="p-5 sm:p-6">
            <SalesOpportunityStages
              stages={stagesOptions}
              currentStage={currentStage}
              onStageChange={handleStageChange}
            />
          </div>
        </section>

        {/* Main form */}
        <form
          onSubmit={handleSubmit(onSubmit)}
          className="rounded-2xl border border-slate-200 bg-white shadow-sm [&>*:first-child]:rounded-t-2xl [&>*:last-child]:rounded-b-2xl"
        >
          <div className="border-b border-slate-100 bg-slate-50/80 px-5 py-2 sm:px-6">
            <h2 className="text-base font-bold text-slate-900">
              اطلاعات فرصت فروش
            </h2>
          </div>

          <div className="grid grid-cols-1 gap-x-6 gap-y-4 p-5 sm:grid-cols-2 sm:p-6 lg:grid-cols-3">
            <EditableField
              label="موضوع"
              value={data?.title}
              name="title"
              control={control}
              errors={errors}
            />

            <EditableDatePicker
              label="تاریخ فروش"
              value={data?.salesDate}
              name="salesDate"
              control={control}
              errors={errors}
            />

            <EditableField
              label="مبلغ"
              value={data?.amount}
              formatDisplayValue={(value) =>
                Number(value).toLocaleString("fa-IR")
              }
              name="amount"
              control={control}
              errors={errors}
            />

            <EditableAutocomplete
              label="حساب فرصت"
              value={data?.opportunityAccountName}
              name="opportunityAccountId"
              control={control}
              errors={errors}
              options={accountsOptions}
              onLoadMore={loadAccountsOptions}
              getDisplayValue={(val) =>
                data?.opportunityAccountName || String(val)
              }
            />

            <EditableAutocomplete
              label="نام کارمند"
              value={data?.employeeName}
              name="employeeId"
              control={control}
              errors={errors}
              options={employeeOptions}
              onLoadMore={loadEmployeeOptions}
              getDisplayValue={(val) => data?.employeeName || String(val)}
            />

            <EditableAutocomplete
              label="منبع سرنخ"
              value={data?.salesOpportunitySource}
              name="salesOpportunitySource"
              control={control}
              errors={errors}
              options={sourcesOptions}
              onLoadMore={loadSourcesOptions}
            />

            <EditableField
              label="قدم بعدی"
              value={data?.nextStep}
              name="nextStep"
              control={control}
              errors={errors}
            />
          </div>

          <div className="flex justify-end border-t border-slate-100 bg-slate-50/50 px-5 py-4 sm:px-6">
            <SubmitButtons isShowCancelBtn={false} />
          </div>
        </form>

        {/* Notes / Activities / Contacts / Products&Services*/}
        <div className="grid gap-5">
          {/* Notes */}
          <section className="min-w-0 overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
            <div className="border-b border-slate-100 bg-slate-50/80 px-5 py-2">
              <h2 className="text-base font-bold text-slate-900">
                یادداشت‌های فرصت
              </h2>
            </div>
            <div className="p-4 sm:p-5 bg-gray-50">
              {data && <SalesOpportunityNotes data={data} />}
            </div>
          </section>

          {/* Products and Services */}
          <section className="min-w-0 overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
            <div className="border-b border-slate-100 bg-slate-50/80 px-5 py-2 flex justify-between">
              <h2 className="text-base font-bold text-slate-900">
                محصولات و خدمات
              </h2>

              <div className="flex gap-2">
                {hasProformaInvoice && (
                  <ButtonUI
                    variant="contained"
                    color="primary"
                    className="bg-primary-dark!"
                    disabled={isProformaLoading}
                    loading={isProformaLoading}
                    onClick={openProformaPreview}
                  >
                    نمایش پیش فاکتور
                  </ButtonUI>
                )}

                <ButtonUI
                  variant="contained"
                  color="primary"
                  className="bg-sky-500!"
                  disabled={!products?.length || isDirty}
                  onClick={() => {
                    setShowProformaInvoiceModal(true);
                  }}
                >
                  تبدیل به پیش فاکتور
                </ButtonUI>
              </div>
            </div>

            <div>
              <ProductsAndServicesOpportunity
                onTotalChange={handleProductsTotalChange}
                onProductsChange={handleProductsChange}
              />
            </div>
          </section>

          {/* Activities */}
          <section className="min-w-0 overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
            <div className="border-b border-slate-100 bg-slate-50/80 px-5 py-2">
              <h2 className="text-base font-bold text-slate-900">
                فعالیت‌های فرصت
              </h2>
            </div>
            <div className="p-4 sm:p-5">
              {data && <SalesOpportunityActivity {...data} />}
            </div>
          </section>

          {/* Contacts */}
          <section className="min-w-0 overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
            <div className="border-b border-slate-100 bg-slate-50/80 px-5 py-2">
              <h2 className="text-base font-bold text-slate-900">
                مخاطبین فرصت
              </h2>
            </div>
            <div className="p-4 sm:p-5">
              {data && <SalesOpportunityContacts {...data} />}
            </div>
          </section>
        </div>

        {/* Return to prospect modal */}
        {isShowReturnModal && (
          <DialogUI
            open
            title="بازگشت از فرصت به سرنخ"
            onClose={() => setIsShowReturnModal(false)}
          >
            <div className="flex flex-col justify-center items-center gap-10">
              <div className="pt-10 text-slate-700">
                آیا از بازگشت این فرصت به سرنخ اطمینان دارید؟
              </div>

              <div className="flex gap-2">
                <ButtonUI
                  onClick={returnToProspectHandler}
                  className="bg-slate-900! hover:bg-slate-800!"
                >
                  ثبت
                </ButtonUI>
                <ButtonUI
                  onClick={() => setIsShowReturnModal(false)}
                  className="bg-red-500! hover:bg-red-600!"
                >
                  لغو
                </ButtonUI>
              </div>
            </div>
          </DialogUI>
        )}

        {/* UnsuccessfulReasons modal */}
        {isShowReasonsModal && (
          <ReasonsModal
            opportunityId={Number(id)}
            onClose={handleReasonsClose}
            onSuccess={handleReasonsSuccess}
            data={data?.reasonsOfUnsuccessfulSale}
          />
        )}

        {/* showProformaInvoiceModal*/}
        {showProformaInvoiceModal && (
          <ProformaInvoiceModal
            fetchData={fetchData}
            products={products}
            onClose={() => {
              setShowProformaInvoiceModal(false);
              getTemporaryProformaInvoiceData();
            }}
          />
        )}

        {showProformaPreview && proformaPreviewUrl && (
          <DialogUI
            open
            title="پیش‌نمایش پیش‌فاکتور"
            onClose={() => setShowProformaPreview(false)}
            maxWidth="lg"
            showFullScreen
          >
            <iframe
              src={proformaPreviewUrl}
              title="پیش‌نمایش پیش‌فاکتور"
              className="h-[75vh] w-full border-0"
            />
          </DialogUI>
        )}
      </div>
    </div>
  );
}
