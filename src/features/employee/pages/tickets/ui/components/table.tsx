import { useEffect } from "react";

import MuiTable from "@/shared/ui/table/muiTable";
import { PopoverCol } from "@/shared/ui/popoverCol";

import { useTicketsCtx } from "../context/hooks";

import { IColumn } from "@/shared/ui/table/muiTable";
import { IGetTicketsResponse } from "../../services/models/getTickets";
import moment from "jalali-moment";

export const Table = () => {
  const {
    states: { isLoading, ticketsList, selectedTicket, pageNumber, pageSize },
    actions: { setPageNumber, setPageSize, setSelectedTicket },
    handlers: { getTicketsList },
  } = useTicketsCtx();

  useEffect(() => {
    getTicketsList({});
  }, [pageNumber, pageSize]);

  const columns: IColumn<IGetTicketsResponse["list"][number]>[] = [
    {
      key: "title",
      dataIndex: "title",
      title: "عنوان",
      width: 250,
    },
    {
      key: "contractName",
      dataIndex: "contractName",
      title: "قرارداد",
      width: 250,
      render: (v) => (v ? <PopoverCol title={v} maxLengthValue={50} /> : "-"),
    },
    {
      key: "description",
      dataIndex: "description",
      title: "توضیحات",
      width: 250,
      render: (v) => <PopoverCol title={v} maxLengthValue={50} />,
    },
    {
      key: "createdAt",
      dataIndex: "createdAt",
      title: "تاریخ ایجاد",
      width: 250,
      render: (v) => (
        <PopoverCol
          title={v ? moment(v).format("jYYYY/jMM/jDD") : "-"}
          maxLengthValue={50}
        />)
    },
    {
      key: "lastResponseDate",
      dataIndex: "lastResponseDate",
      title: "تاریخ آخرین پاسخ",
      width: 250,
      render: (v) => (
        <PopoverCol
          title={v ? moment(v).format("jYYYY/jMM/jDD") : "-"}
          maxLengthValue={50}
        />)
    },
    {
      key: "customerName",
      dataIndex: "customerName",
      title: "نام مشتری",
      width: 250,
      render: (v) => <PopoverCol title={v} maxLengthValue={50} />,
    },
    {
      key: "ticketStatus",
      dataIndex: "ticketStatus",
      title: "وضعیت",
      width: 250,
      render: (v) => <PopoverCol title={(v === 0 ? 'فعال' : 'غیرفعال')} maxLengthValue={50} />,
    },
  ];

  useEffect(() => {
    console.log('ticketsList ==>', ticketsList);
  }, [ticketsList])

  return (
    <div className="h-full">
      <MuiTable
        loading={isLoading}
        rowKey="id"
        columns={columns}
        selectedRow={selectedTicket}
        data={ticketsList?.list ?? []}
        pageNumber={ticketsList?.pagination.pageNumber}
        totalPages={ticketsList?.pagination.totalPages}
        totalCount={ticketsList?.pagination.totalCount}
        pageSize={ticketsList?.pagination.pageSize}
        onClick={setSelectedTicket}
        onPaginationLoad={(pn, ps) => {
          setPageNumber(pn + 1);
          setPageSize(ps);
        }}
      />
    </div>
  );
};
