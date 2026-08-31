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

export const Table = () => {
  const {
    states: { isLoading, selectedSalesOpportunity, salesOpportunityList },
    actions: { setPageNumber, setPageSize, setSelectedSalesOpportunity },
    handlers: { getAllSalesOpportunityAsync },
  } = useSalesOpportunityCtx();

  const {
    handlers: { onNavigate },
  } = useTabCtx();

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
      key: "salesOpportunityStage",
      dataIndex: "salesOpportunityStage",
      title: "مرحله",
      width: 50,
      render: (v) => v?.title || "-",
    },
    {
      key: "employeeName",
      dataIndex: "employeeName",
      title: "کارمند",
      width: 50,
    },
    {
      key: "amount",
      dataIndex: "amount",
      title: "مبلغ",
      width: 50,
      render: (v) => toPersianDigits(v),
    },
    // {
    //   key: "salesDate",
    //   dataIndex: "salesDate",
    //   title: "تاریخ فروش",
    //   width: 50,
    //   render: (v) => (v ? ToShamsiDate(v) : "-"),
    // },
    // {
    //   key: "salesProbability",
    //   dataIndex: "salesProbability",
    //   title: "احتمال فروش",
    //   width: 50,
    //   render: (v) => <span>{toPersianDigits(v)}%</span>,
    // },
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
