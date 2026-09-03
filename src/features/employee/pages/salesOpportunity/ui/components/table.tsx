/* eslint-disable react-hooks/set-state-in-effect */
import MuiTable, { IColumn } from "@/shared/ui/table/muiTable";
import { useTabCtx } from "@/app/providers/tabProvider/hooks";
import {
  EmployeeRoutes,
  EmployeeRoutesLabel,
} from "@/app/routes/privateRoutes/employee/types";
import { useSalesOpportunityCtx } from "../context/hooks";
import { useEffect, useState } from "react";
import {
  toPersianDigits,
  toPersianTimes,
  ToShamsiDate,
} from "@/shared/lib/helper/dateTimeHelper";
import { TooltipUI } from "@/shared/ui/tooltipUI";
import { ICONS } from "@/shared/constants/icons";
import { deleteOpportunity, getStagesSelectList } from "../../services";
import toast from "react-hot-toast";

interface Stage {
  key: number;
  label: string;
}

export const Table = () => {
  const {
    states: { isLoading, selectedSalesOpportunity, salesOpportunityList },
    actions: { setPageNumber, setPageSize, setSelectedSalesOpportunity },
    handlers: { getAllSalesOpportunityAsync },
  } = useSalesOpportunityCtx();

  const [stages, setStages] = useState<Stage[]>([]);

  const {
    handlers: { onNavigate },
  } = useTabCtx();

  const handleRemove = async (id: number) => {
    try {
      const response = await deleteOpportunity(id);
      toast.success(response?.data);
      getAllSalesOpportunityAsync();
    } catch (error) {
      console.error("Error deleting opportunity:", error);
    }
  };

  const fetchStages = async () => {
    const response = await getStagesSelectList({});
    setStages(response?.data);
  };

  useEffect(() => {
    console.log("--stages:", stages);
  }, [stages]);

  const columns: IColumn<any>[] = [
    {
      key: "createDate",
      dataIndex: "createDate",
      title: "تاریخ ایجاد",
      width: 10,
      render: (v) => {
        if (!v) return "-";

        const datePart = v.split("T")[0]; // "2026-08-11"
        const timePart = v.split("T")[1]?.split(".")[0]; // "08:38:27"

        return (
          <div className="flex justify-center items-center gap-2">
            <span className="text-xs text-gray-500">
              {toPersianTimes(timePart || v)}
            </span>
            <span className="text-sm font-medium">
              {ToShamsiDate(datePart)}
            </span>
          </div>
        );
      },
    },
    {
      key: "title",
      dataIndex: "title",
      title: "عنوان",
      width: 220,
      render: (v, r) => (
        <button
          className="hover:underline cursor-pointer text-sm text-primary-dark"
          onClick={() => {
            console.log(r);

            onNavigate({
              title: `${EmployeeRoutesLabel[EmployeeRoutes.SalesOpportunity]} ${r.title}`,
              path: `${EmployeeRoutes.SalesOpportunity}/details/${r.id}`,
            });
          }}
        >
          {v}
        </button>
      ),
    },
    {
      key: "salesOpportunityStage",
      dataIndex: "salesOpportunityStage",
      title: "مرحله",
      width: 100,
      render: (v) => {
        if (!v) return "-";

        const stage = stages?.find((item) => item.key === v);
        return stage?.label || `مرحله ${v}`;
      },
    },
    {
      key: "updateDate",
      dataIndex: "updateDate",
      title: "تاریخ ویرایش",
      width: 50,
      render: (v) => {
        if (!v) return "-";

        const datePart = v.split("T")[0]; // "2026-08-11"
        const timePart = v.split("T")[1]?.split(".")[0]; // "08:38:27"

        return (
          <div className="flex justify-center items-center gap-2">
            <span className="text-xs text-gray-500">
              {toPersianTimes(timePart || v)}
            </span>
            <span className="text-sm font-medium">
              {ToShamsiDate(datePart)}
            </span>
          </div>
        );
      },
    },
    {
      key: "salesProbability",
      dataIndex: "salesProbability",
      title: "احتمال فروش",
      width: 80,
      render: (v) => (v ? `${toPersianDigits(v)}%` : "-"),
    },
    {
      key: "opportunityAccountName",
      dataIndex: "opportunityAccountName",
      title: "حساب",
      width: 180,
    },
    {
      key: "lastUpdateActivityDate",
      dataIndex: "lastUpdateActivityDate",
      title: "تاریخ آخرین فعالیت",
      width: 50,
      render: (v) => {
        if (!v) return "-";

        const datePart = v.split("T")[0]; // "2026-08-11"
        const timePart = v.split("T")[1]?.split(".")[0]; // "08:38:27"

        return (
          <div className="flex justify-center items-center gap-2">
            <span className="text-xs text-gray-500">
              {toPersianTimes(timePart || v)}
            </span>
            <span className="text-sm font-medium">
              {ToShamsiDate(datePart)}
            </span>
          </div>
        );
      },
    },
    {
      key: "amount",
      dataIndex: "amount",
      title: "مبلغ کل",
      width: 100,
      render: (v) => {
        if (!v && v !== 0) return "-";
        return toPersianDigits(Number(v).toLocaleString("fa-IR"));
      },
    },
    {
      key: "employeeName",
      dataIndex: "employeeName",
      title: "کارمند",
      width: 120,
    },
    {
      key: "",
      dataIndex: "",
      title: "عملیات",
      width: 20,
      render: (v, r) => (
        <div className="flex items-center justify-center">
          <TooltipUI title="حذف" placement="top">
            <ICONS.Remove
              size={15}
              className="text-red-500"
              onClick={() => {
                handleRemove(r.id);
                console.log(v);
              }}
            />
          </TooltipUI>
        </div>
      ),
    },
  ];

  useEffect(() => {
    getAllSalesOpportunityAsync();
    fetchStages();
  }, []);

  return (
    <div className="h-full">
      <MuiTable
        loading={isLoading}
        rowKey="id"
        columns={columns}
        selectedRow={selectedSalesOpportunity}
        data={
          Array.isArray(salesOpportunityList?.data?.list)
            ? salesOpportunityList?.data?.list
            : []
        }
        pageNumber={salesOpportunityList?.data?.pagination.pageNumber}
        totalPages={salesOpportunityList?.data?.pagination.totalPages}
        totalCount={salesOpportunityList?.data?.pagination.totalCount}
        pageSize={salesOpportunityList?.data?.pagination.pageSize}
        onClick={setSelectedSalesOpportunity}
        onPaginationLoad={(pn, ps) => {
          setPageNumber(pn + 1);
          setPageSize(ps);
        }}
      />
    </div>
  );
};
