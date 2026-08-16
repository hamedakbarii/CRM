import MuiTable, { IColumn } from "@/shared/ui/table/muiTable";
import { useEffect } from "react";
import { useAccountCtx } from "../context/hooks";
import {
  toPersianDigits,
  ToShamsiDate,
} from "@/shared/lib/helper/dateTimeHelper";

export default function Table() {
  const {
    states: { accountsList },
    handlers: { getAllAccountsAsync },
  } = useAccountCtx();

  const columns: IColumn<any>[] = [
    {
      key: "title",
      dataIndex: "title",
      title: "عنوان",
      width: 90,
    },
    {
      key: "phoneNumber",
      dataIndex: "phoneNumber",
      title: "تلفن",
      width: 90,
      render: (v) => (v ? toPersianDigits(v) : "-"),
    },
    {
      key: "phoneNumber",
      dataIndex: "phoneNumber",
      title: "تلفن همراه",
      width: 90,
      render: (v) => (v ? toPersianDigits(v) : "-"),
    },
    {
      key: "economicCode",
      dataIndex: "economicCode",
      title: "کد اکونومی",
      width: 90,
      render: (v) => (v ? toPersianDigits(v) : "-"),
    },
    {
      key: "createDate",
      dataIndex: "createDate",
      title: "تاریخ ایجاد",
      width: 90,
      render: (v) => (v ? ToShamsiDate(v) : "-"),
    },
    {
      key: "description",
      dataIndex: "description",
      title: "توضیحات",
      width: 90,
      render: (v) => (v ? v : "-"),
    },
  ];

  useEffect(() => {
    getAllAccountsAsync();
  }, []);

  return (
    <div className="h-full">
      <MuiTable
        // loading={isLoading}
        rowKey="id"
        columns={columns}
        // selectedRow={selectedTicket}
        data={accountsList ?? []}
        // pageNumber={reversedTicketsList?.pagination.pageNumber}
        // totalPages={reversedTicketsList?.pagination.totalPages}
        // totalCount={reversedTicketsList?.pagination.totalCount}
        // pageSize={reversedTicketsList?.pagination.pageSize}
        // onClick={setSelectedTicket}
        // onPaginationLoad={(pn, ps) => {
        //   setPageNumber(pn + 1);
        //   setPageSize(ps);
        // }}
      />
    </div>
  );
}
