import MuiTable, { IColumn } from "@/shared/ui/table/muiTable";

import { useEffect } from "react";
import { useSalesProspectCtx } from "../context/hooks";
import { IGetSalesProspectList } from "../../services/types";
import { useTabCtx } from "@/app/providers/tabProvider/hooks";
import {
  EmployeeRoutes,
  EmployeeRoutesLabel,
} from "@/app/routes/privateRoutes/employee/types";

export const Table = () => {
  const {
    states: { salesProspectList, selectedSalesProspect, isLoading },
    actions: { setPageNumber, setPageSize, setSelectedSalesProspect },
    handlers: { getSalesProspectList },
  } = useSalesProspectCtx();

  const {
    handlers: { onNavigate },
  } = useTabCtx();

  useEffect(() => {
    getSalesProspectList({});
  }, []);

  const columns: IColumn<IGetSalesProspectList>[] = [
    {
      key: "title",
      dataIndex: "title",
      title: "عنوان",
      width: 150,
      render: (v, r) => (
        <button
          className="hover:underline cursor-pointer text-sm"
          onClick={() => {
            onNavigate({
              title: `${EmployeeRoutesLabel[EmployeeRoutes.SalesProspectDetails]} ${r.targetFullName}`,
              path: `${EmployeeRoutes.SalesProspect}/details/${r.id}`,
            });
          }}
        >
          {v}
        </button>
      ),
    },
    {
      key: "targetFullName",
      dataIndex: "targetFullName",
      title: "نام کامل هدف",
      width: 150,
    },
    {
      key: "targetCompany",
      dataIndex: "targetCompany",
      title: "شرکت هدف",
      width: 150,
    },
    {
      key: "cellPhoneNumber",
      dataIndex: "cellPhoneNumber",
      title: "تلفن همراه",
      width: 150,
    },
    {
      key: "salesProspectsStatus",
      dataIndex: "salesProspectsStatus",
      title: "وضعیت سرنخ",
      width: 150,
    },
  ];

  return (
    <div className="h-full">
      <MuiTable
        loading={isLoading}
        rowKey="id"
        columns={columns}
        selectedRow={selectedSalesProspect}
        data={
          Array.isArray(salesProspectList?.data?.list)
            ? salesProspectList?.data?.list
            : []
        }
        pageNumber={salesProspectList?.data?.pagination.pageNumber}
        totalPages={salesProspectList?.data?.pagination.totalPages}
        totalCount={salesProspectList?.data?.pagination.totalCount}
        pageSize={salesProspectList?.data?.pagination.pageSize}
        onClick={setSelectedSalesProspect}
        onPaginationLoad={(pn, ps) => {
          setPageNumber(pn + 1);
          setPageSize(ps);
        }}
      />
    </div>
  );
};
