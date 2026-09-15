import MuiTable, { IColumn } from "@/shared/ui/table/muiTable";
import { useInventoriesCtx } from "../context/hooks";
import { useEffect } from "react";
import {
  toPersianDigits,
  ToShamsiDate,
} from "@/shared/lib/helper/dateTimeHelper";

export default function Table() {
  const {
    states: { pageNumber, pageSize, selectedInventory, inventoriesList },
    actions: { setPageNumber, setPageSize, setSelectedInventory },
    handlers: { getInventoriesList },
  } = useInventoriesCtx();

  const columns: IColumn<any["list"][number]>[] = [
    {
      key: "materialName",
      dataIndex: "materialName",
      title: "نام کالا",
    },
    {
      key: "mainUnitTypeName",
      dataIndex: "mainUnitTypeName",
      title: "نوع کالا اصلی",
    },
    {
      key: "subUnitTypeName",
      dataIndex: "subUnitTypeName",
      title: "نوع کالا فرعی",
      render: (v) => <span>{v || "-"}</span>,
    },
    {
      key: "orderLimit",
      dataIndex: "orderLimit",
      title: "حداکثر سفارش",
      render: (v) => <span>{v ? toPersianDigits(v) : "-"}</span>,
    },
    {
      key: "inventoryCount",
      dataIndex: "inventoryCount",
      title: "موجودی",
      render: (v) => <span>{v ? toPersianDigits(v) : "-"}</span>,
    },
    {
      key: "salePrice",
      dataIndex: "salePrice",
      title: "قیمت فروش",
      render: (v) => <span>{v ? v.toLocaleString() : "-"}</span>,
    },
    {
      key: "expireDates",
      dataIndex: "expireDates",
      title: "تاریخ انقضا",
      render: (v) => <span>{v ? ToShamsiDate(v) : "-"}</span>,
    },
  ];

  useEffect(() => {
    getInventoriesList();
  }, []);

  return (
    <div className="h-full">
      <MuiTable
        columns={columns}
        data={inventoriesList?.list ?? []}
        selectedRow={selectedInventory}
        rowKey={"id"}
        onClick={setSelectedInventory}
        pageNumber={pageNumber}
        pageSize={pageSize}
        onPaginationLoad={(pn, ps) => {
          setPageNumber(pn + 1);
          setPageSize(ps);
        }}
      />
    </div>
  );
}
