import { useEffect } from "react";
import { ToShamsiDate } from "@/shared/lib/helper/dateTimeHelper";

import MuiTable from "@/shared/ui/table/muiTable";
import { PopoverCol } from "@/shared/ui/popoverCol";

import { useCustomerNotesCtx } from "../context/hooks";

import { IColumn } from "@/shared/ui/table/muiTable";
import { IGetCustomerNotesResponse } from "../../services/models/getCustomerNotes";

export const Table = () => {
  const {
    states: {
      isLoading,
      customerNotesList,
      selectedCustomerNote,
      pageNumber,
      pageSize,
    },
    actions: { setPageNumber, setPageSize, setSelectedCustomerNote },
    handlers: { getCustomerNotesList },
  } = useCustomerNotesCtx();

  useEffect(() => {
    getCustomerNotesList({});
  }, [pageNumber, pageSize]);

  const columns: IColumn<IGetCustomerNotesResponse["list"][number]>[] = [
    {
      key: "employeeFullName",
      dataIndex: "employeeFullName",
      title: "نام کارمند",
    },
    {
      key: "customerFullName",
      dataIndex: "customerFullName",
      title: "نام مشتری",
    },
    {
      key: "createdAt",
      dataIndex: "createdAt",
      title: "تاریخ ایجاد",
      render: (v) => ToShamsiDate(v),
    },
    {
      key: "content",
      dataIndex: "content",
      title: "متن",
      render: (v) => <PopoverCol title={v} maxLengthValue={50} />,
    },
  ];

  return (
    <div className="h-full">
      <MuiTable
        loading={isLoading}
        rowKey="customerNoteId"
        columns={columns}
        selectedRow={selectedCustomerNote}
        data={customerNotesList?.list ?? []}
        pageNumber={customerNotesList?.pagination.pageNumber}
        totalPages={customerNotesList?.pagination.totalPages}
        totalCount={customerNotesList?.pagination.totalCount}
        pageSize={customerNotesList?.pagination.pageSize}
        onClick={setSelectedCustomerNote}
        onPaginationLoad={(pn, ps) => {
          setPageNumber(pn + 1);
          setPageSize(ps);
        }}
      />
    </div>
  );
};
