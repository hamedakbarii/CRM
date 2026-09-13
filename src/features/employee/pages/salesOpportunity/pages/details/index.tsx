// SalesOpportunityDetails.tsx
import { useEffect, useState } from "react";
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
import { EditableAutocomplete } from "../../../SalesProspect/pages/details/components/EditableAutocomplete";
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
}

export default function SalesOpportunityDetails() {
  const {
    handlers: { onCloseTab },
  } = useTabCtx();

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
  const [isShowReturnModal, setIsShowReturnModal] = useState(false);

  const params = useParams();
  const id = params.id;

  const fetchData = async () => {
    if (!id) return;

    try {
      const response = await getSalesOpportunityById(id);
      setData(response?.data);
    } catch (err) {
      console.log(err);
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
    },
  });

  const returnToProspectHandler = async () => {
    if (!id) return;

    const response = await returnToProspect(+id);
    toast.success(response.data);
    setIsShowReturnModal(false);
    const path = `${location.pathname}${location.search}`;
    onCloseTab(path);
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
    });
  }, [data, reset]);

  const onSubmit = async (formData: SalesOpportunityForm) => {
    const path = location.pathname;
    try {
      await updateSalesOpportunity(id, formData as any);

      await fetchData();
      onCloseTab(path);
    } catch (err) {
      console.log("Error updating opportunity:", err);
    }
  };

  useEffect(() => {
    fetchData();
    loadStagesOptions({});
    loadSourcesOptions({});
  }, []);

  const handleStageChange = (stageId: number) => {
    setValue("salesOpportunityStage", stageId, {
      shouldDirty: true,
      shouldValidate: true,
    });
  };

  useEffect(() => {
    const stage = watch("salesOpportunityStage");

    const probabilityMap: Record<number, number> = {
      1: 20,
      2: 40,
      3: 60,
      4: 80,
      5: 100,
    };

    const probability = probabilityMap[stage] || 0;

    setValue("salesProbability", probability, {
      shouldDirty: true,
      shouldValidate: true,
    });
  }, [watch("salesOpportunityStage")]);

  return (
    <div className="w-full min-h-full p-4 flex flex-col gap-5">
      <div className="w-full flex justify-between">
        <div>جزئیات فرصت</div>

        {data?.prospectId != null && (
          <ButtonUI
            className="bg-gray-700!"
            onClick={() => {
              setIsShowReturnModal(true);
            }}
          >
            بازگشت به سرنخ
          </ButtonUI>
        )}
      </div>

      <form onSubmit={handleSubmit(onSubmit)} className="flex flex-col">
        <div className="mb-10">
          <SalesOpportunityStages
            stages={stagesOptions}
            currentStage={watch("salesOpportunityStage")}
            onStageChange={handleStageChange}
          />
        </div>

        <div className="grid gap-2 grid-cols-2">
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
            label="احتمال فروش"
            value={watch("salesProbability")}
            name="salesProbability"
            control={control}
            errors={errors}
          />

          <EditableField
            label="مبلغ"
            value={toPersianDigits(
              Number(data?.amount).toLocaleString("fa-IR"),
            )}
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

        <div className="mt-10">
          <SubmitButtons isShowCancelBtn={false} />
        </div>
      </form>

      <div>{data && <SalesOpportunityNotes data={data} />}</div>
      <div>{data && <SalesOpportunityActivity {...data} />}</div>
      <div>{data && <SalesOpportunityContacts {...data} />}</div>

      {isShowReturnModal && (
        <DialogUI
          open
          title="بازگشت از فرصت به سرنخ"
          onClose={() => {
            setIsShowReturnModal(false);
          }}
        >
          <div className="flex flex-col justify-center items-center gap-10">
            <div className="pt-10">
              آیا از بازگشت این فرصت به سرنخ اطمینان دارید؟
            </div>

            <div className="flex gap-2">
              <ButtonUI
                onClick={returnToProspectHandler}
                className="bg-gray-700!"
              >
                ثبت
              </ButtonUI>
              <ButtonUI
                onClick={() => setIsShowReturnModal(false)}
                className="bg-red-500!"
              >
                لغو
              </ButtonUI>
            </div>
          </div>
        </DialogUI>
      )}
    </div>
  );
}
