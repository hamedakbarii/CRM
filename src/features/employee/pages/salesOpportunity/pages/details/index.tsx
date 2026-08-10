import { useEffect, useState } from "react";
import { useParams } from "react-router-dom";
import { getSalesOpportunityById } from "../../services";
import { useForm } from "react-hook-form";
// import { zodResolver } from "@hookform/resolvers/zod";
import { SubmitButtons } from "@/shared/ui/submitButtons";
import { EditableField } from "../../../SalesProspect/pages/details/components/editableField";
import { EditableAutocomplete } from "../../../SalesProspect/pages/details/components/EditableAutocomplete";
import { IAutoCompleteUIOptions } from "@/shared/ui/autoCompleteUI";
import { getEmployeeSelectList } from "@/shared/services";
import { ILoadMoreParams } from "@/shared/constants/types";
import SalesOpportunityActivity from "./components/salesOpportunityActivity/ui";

export default function SalesOpportunityDetails() {
  const [data, setData] = useState<any>();
  const [employeeOptions, setEmployeeOptions] = useState<
    IAutoCompleteUIOptions<string, number>[]
  >([]);

  const params = useParams();
  const id = params.id;

  const fetchData = async () => {
    if (!id) return;

    try {
      const response = await getSalesOpportunityById(id);
      setData(response);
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
  }, []);

  return (
    <div className="w-full h-full p-4">
      <div>جزئیات فرصت</div>

      <form onSubmit={handleSubmit(onSubmit)} className="flex flex-col py-2">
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
            value={data?.title}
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

          <EditableField
            label="حساب فرصت"
            value={data?.opportunityAccountId}
            name="opportunityAccountId"
            control={control}
            errors={errors}
          />

          <EditableField
            label="مرحله فرصت"
            value={data?.opportunityAccountId}
            name="salesOpportunityStage"
            control={control}
            errors={errors}
          />

          <EditableAutocomplete
            label="نام کارمند"
            value={data?.employee?.employeeId}
            name="employeeId"
            control={control}
            errors={errors}
            options={employeeOptions}
            onLoadMore={loadEmployeeOptions}
            getDisplayValue={(val) =>
              data?.employee?.employeeName || String(val)
            }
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

      <div className="mt-10">
        <SalesOpportunityActivity />
      </div>
    </div>
  );
}
