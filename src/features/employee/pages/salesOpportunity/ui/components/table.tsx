import MuiTable, { IColumn } from "@/shared/ui/table/muiTable";
import { useTabCtx } from "@/app/providers/tabProvider/hooks";
import {
  EmployeeRoutes,
  EmployeeRoutesLabel,
} from "@/app/routes/privateRoutes/employee/types";
import { useSalesOpportunityCtx } from "../context/hooks";
import { useEffect } from "react";
import {
  toPersianDigits,
  ToShamsiDate,
} from "@/shared/lib/helper/dateTimeHelper";
import { TooltipUI } from "@/shared/ui/tooltipUI";
import { ICONS } from "@/shared/constants/icons";
import { deleteOpportunity } from "../../services";
import toast from "react-hot-toast";

export const Table = () => {
  const {
    states: { isLoading, selectedSalesOpportunity, salesOpportunityList },
    actions: { setPageNumber, setPageSize, setSelectedSalesOpportunity },
    handlers: { getAllSalesOpportunityAsync },
  } = useSalesOpportunityCtx();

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

  const columns: IColumn<any>[] = [
    {
      key: "createDate",
      dataIndex: "createDate",
      title: "تاریخ ایجاد",
      width: 50,
      render: (v) => (v ? ToShamsiDate(v) : "-"),
    },
    {
      key: "title",
      dataIndex: "title",
      title: "عنوان",
      width: 150,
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
      width: 50,
      render: (v) => v?.title || "-",
    },
    {
      key: "updateDate",
      dataIndex: "updateDate",
      title: "تاریخ ویرایش",
      width: 50,
      render: (v) => (v ? ToShamsiDate(v) : "-"),
    },
    {
      key: "salesProbability",
      dataIndex: "salesProbability",
      title: "احتمال فروش",
      width: 50,
      render: (v) => (v ? `${toPersianDigits(v)}%` : "-"),
    },
    {
      key: "opportunityAccountName",
      dataIndex: "opportunityAccountName",
      title: "حساب",
      width: 50,
    },
    {
      key: "lastUpdateActivityDate",
      dataIndex: "lastUpdateActivityDate",
      title: "تاریخ آخرین فعالیت",
      width: 50,
      render: (v) => (v ? ToShamsiDate(v) : "-"),
    },
    {
      key: "amount",
      dataIndex: "amount",
      title: "مبلغ کل",
      width: 50,
      render: (v) => {
        if (!v && v !== 0) return "-";
        return toPersianDigits(Number(v).toLocaleString("fa-IR"));
      },
    },
    {
      key: "employeeName",
      dataIndex: "employeeName",
      title: "کارمند",
      width: 50,
    },
    {
      key: "",
      dataIndex: "",
      title: "عملیات",
      width: 50,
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
