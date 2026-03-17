import { useEffect } from "react";

import MuiTable from "@/shared/ui/table/muiTable";
import { PopoverCol } from "@/shared/ui/popoverCol";

import { useContractsCtx } from "../context/hooks";

import { IColumn } from "@/shared/ui/table/muiTable";
import { IGetContractsResponse } from "../../services/models/getContracts";

export const Table = () => {
  const {
    states: {
      isLoading,
      contractsList,
      selectedContract,
      pageNumber,
      pageSize,
    },
    actions: { setPageNumber, setPageSize, setSelectedContract },
    handlers: { getContractsList },
  } = useContractsCtx();

  useEffect(() => {
    getContractsList({});
  }, [pageNumber, pageSize]);

  const columns: IColumn<IGetContractsResponse["list"][number]>[] = [
    {
      key: "name",
      dataIndex: "name",
      title: "عنوان",
      width: 150,
    },
    {
      key: "description",
      dataIndex: "description",
      title: "توضیحات",
      width: 250,
      render: (v) => <PopoverCol title={v} maxLengthValue={40} />,
    },
  ];

  return (
    <div className="h-full">
      <MuiTable
        loading={isLoading}
        rowKey="id"
        columns={columns}
        selectedRow={selectedContract}
        data={contractsList?.list ?? []}
        pageNumber={contractsList?.pagination.pageNumber}
        totalPages={contractsList?.pagination.totalPages}
        totalCount={contractsList?.pagination.totalCount}
        pageSize={contractsList?.pagination.pageSize}
        onClick={setSelectedContract}
        onPaginationLoad={(pn, ps) => {
          setPageNumber(pn + 1);
          setPageSize(ps);
        }}
      />
    </div>
  );
};
