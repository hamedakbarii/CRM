import { useEffect } from "react";

import { ToShamsiDate } from "@/shared/lib/helper/dateTimeHelper";

import MuiTable from "@/shared/ui/table/muiTable";
import { BadgeUI } from "@/shared/ui/badgeUI";

import { useSupportContractsCtx } from "../context/hooks";

import { IColumn } from "@/shared/ui/table/muiTable";
import { IGetSupportContractsResponse } from "../../services/models/getSupportContracts";

export const Table = () => {
  const {
    states: {
      isLoading,
      supportContractsList,
      selectedSupportContract,
      pageNumber,
      pageSize,
    },
    actions: { setPageNumber, setPageSize, setSelectedSupportContract },
    handlers: { getSupportContractsList },
  } = useSupportContractsCtx();

  useEffect(() => {
    getSupportContractsList({});
  }, [pageNumber, pageSize]);

  const columns: IColumn<IGetSupportContractsResponse["list"][number]>[] = [
    {
      key: "productName",
      dataIndex: "productName",
      title: "محصول",
    },
    {
      key: "customerFullName",
      dataIndex: "customerFullName",
      title: "مشتری",
    },
    {
      key: "startDate",
      dataIndex: "startDate",
      title: "بازه قرارداد",
      render: (v, r) => ` ${ToShamsiDate(v)} - ${ToShamsiDate(r.endDate)}`,
      width: 250,
    },
    {
      key: "isActive",
      dataIndex: "isActive",
      title: "وضعیت",
      render: (v: boolean) => (
        <div className="flex justify-center">
          <BadgeUI
            label={v ? "فعال" : "غیرفعال"}
            varriant={v ? "success" : "error"}
          />
        </div>
      ),
    },
  ];

  return (
    <div className="h-full">
      <MuiTable
        loading={isLoading}
        rowKey="id"
        columns={columns}
        selectedRow={selectedSupportContract}
        data={supportContractsList?.list ?? []}
        pageNumber={supportContractsList?.pagination.pageNumber}
        totalPages={supportContractsList?.pagination.totalPages}
        totalCount={supportContractsList?.pagination.totalCount}
        pageSize={supportContractsList?.pagination.pageSize}
        onClick={setSelectedSupportContract}
        onPaginationLoad={(pn, ps) => {
          setPageNumber(pn + 1);
          setPageSize(ps);
        }}
      />
    </div>
  );
};
