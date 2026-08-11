import { useEffect, useState } from "react";
import { useParams } from "react-router-dom";
import {
  getSalesOpportunityAccounts,
  getSalesOpportunityById,
  getStagesSelectList,
} from "../../services";
import { useForm } from "react-hook-form";
// import { zodResolver } from "@hookform/resolvers/zod";
import { SubmitButtons } from "@/shared/ui/submitButtons";
import { EditableField } from "../../../SalesProspect/pages/details/components/editableField";
import { EditableAutocomplete } from "../../../SalesProspect/pages/details/components/EditableAutocomplete";
import { IAutoCompleteUIOptions } from "@/shared/ui/autoCompleteUI";
import { getEmployeeSelectList } from "@/shared/services";
import { ILoadMoreParams } from "@/shared/constants/types";
import SalesOpportunityActivity from "./components/salesOpportunityActivity/ui";
import { ToShamsiDate } from "@/shared/lib/helper/dateTimeHelper";
import { ISalesOpportunityDetails } from "../../ui/context/interface";
import SalesOpportunityContacts from "./components/salesOpportunityContacts/ui";
import SalesOpportunityStages from "../../ui/components/SalesOpportunityStages";
import SalesOpportunityNotes from "./components/salesOpportunityNotes/ui";

export default function SalesOpportunityDetails() {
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

  const params = useParams();
  const id = params.id;

  const fetchData = async () => {
    if (!id) return;

    try {
      const response = await getSalesOpportunityById(id);
      console.log(response?.data);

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

  const {
    control,
    formState: { errors },
    handleSubmit,
  } = useForm<any>({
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
    // resolver: zodResolver(AddSalesOpportunitySchema),
  });

  const onSubmit = () => {
    // updateSalesOpportunity
  };

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    fetchData();
    loadStagesOptions({});
  }, []);

  const handleStageChange = (stageId: number) => {
    console.log("Selected stage:", stageId);

    // فعلاً فقط برای تست
    // بعداً:
    // updateSalesOpportunity(...)
  };

  return (
    <div className="w-full h-full overflow-y-scroll p-4 flex flex-col gap-5">
      <div>جزئیات فرصت</div>

      <form onSubmit={handleSubmit(onSubmit)} className="flex flex-col py-2">
        <SalesOpportunityStages
          stages={stagesOptions}
          currentStage={data?.salesOpportunityStage}
          onStageChange={handleStageChange}
        />

        <div className="grid gap-2 grid-cols-2">
          <EditableField
            label="موضوع"
            value={data?.title}
            name="title"
            control={control}
            errors={errors}
          />

          <EditableField
            label="تاریخ فروش"
            value={data?.salesDate ? ToShamsiDate(data.salesDate) : ""}
            name="salesDate"
            control={control}
            errors={errors}
          />

          <EditableField
            label="احتمال فروش"
            value={data?.title}
            name="salesProbability"
            control={control}
            errors={errors}
          />

          <EditableField
            label="مبلغ"
            value={data?.amount}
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

          <EditableField
            label="منبع فرصت"
            value={data?.salesOpportunitySource}
            name="salesOpportunitySource"
            control={control}
            errors={errors}
          />

          <EditableField
            label="مرحله بعد"
            value={data?.nextStep}
            name="nextStep"
            control={control}
            errors={errors}
          />
        </div>

        <div className="mt-10">
          <SubmitButtons isShowCancelBtn={false} submitLabel="ویرایش" />
        </div>
      </form>

      <div>{data && <SalesOpportunityActivity {...data} />}</div>

      <div>{data && <SalesOpportunityContacts {...data} />}</div>

      <div>{data && <SalesOpportunityNotes data={data} />}</div>
    </div>
  );
}
