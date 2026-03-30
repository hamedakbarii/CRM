import { useEffect } from "react";

import MuiTable from "@/shared/ui/table/muiTable";
import { PopoverCol } from "@/shared/ui/popoverCol";

import { useTicketsCtx } from "../context/hooks";

import { IColumn } from "@/shared/ui/table/muiTable";
import { IGetTicketsResponse } from "../../services/models/getTickets";
import moment from "jalali-moment";
import { BadgeUI } from "@/shared/ui/badgeUI";
import { EmployeeRoutes, EmployeeRoutesLabel } from "@/app/routes/privateRoutes/employee/types";
import { useTabCtx } from "@/app/providers/tabProvider/hooks";
import { useNavigate } from "react-router-dom";

export const Table = () => {
  const {
    states: { isLoading, ticketsList, selectedTicket, pageNumber, pageSize },
    actions: { setPageNumber, setPageSize, setSelectedTicket },
    handlers: { getTicketsList },
  } = useTicketsCtx();

  const {
    states: { tabItems },
    handlers: { onNavigate },
  } = useTabCtx();
  const navigate = useNavigate();


  useEffect(() => {
    getTicketsList({});
  }, [pageNumber, pageSize]);

  const columns: IColumn<IGetTicketsResponse["list"][number]>[] = [
    {
      key: "createdAt",
      dataIndex: "createdAt",
      title: "تاریخ ایجاد",
      width: 150,
      render: (v) => (
        <PopoverCol
          title={v ? moment(v).format("jYYYY/jMM/jDD") : "-"}
          maxLengthValue={50}
        />)
    },
    {
      key: "title",
      dataIndex: "title",
      title: "عنوان",
      width: 400,
      render: (v, r) => <div className="transition-all duration-300 hover:underline" onClick={() => {
        const path = `${EmployeeRoutes.Tickets}/${r.id}`;
        const exist = tabItems.find((t) => t.path === path);
        if (!exist) {
          onNavigate({
            title: `${EmployeeRoutesLabel[EmployeeRoutes.TicketsAnswer]} ${v}`,
            path,
          });
        } else {
          navigate(path);
        }
      }}>
        <span>{v}</span>
      </div>
    },
    {
      key: "customerName",
      dataIndex: "customerName",
      title: "نام مشتری",
      width: 200,
      render: (v) => <PopoverCol title={v} maxLengthValue={50} />,
    },
    {
      key: "ticketStatus",
      dataIndex: "ticketStatus",
      title: "وضعیت",
      width: 250,
      render: (v) => (
        <div className="flex justify-center items-center">
          {/* <PopoverCol title={''} maxLengthValue={50} />, */}
          <BadgeUI
            label={v === 0 ? 'باز' : v === 1 ? "درحال انجام" : v === 2 ? 'انجام شده' : v === 3 ? 'بسته شده' : '-'}
            varriant={
              v === 0 ? 'primary' : v === 1 ? 'error' : v === 2 ? 'success' : v === 3 ? 'inherit' : 'inherit'
            }
          />
        </div>
      )
    },
    {
      key: "description",
      dataIndex: "description",
      title: "توضیحات",
      width: 250,
      render: (v) => <PopoverCol title={v} maxLengthValue={50} />,
    },
    {
      key: "lastResponseDate",
      dataIndex: "lastResponseDate",
      title: "تاریخ آخرین پاسخ",
      width: 150,
      render: (v) => (
        <PopoverCol
          title={v ? moment(v).format("jYYYY/jMM/jDD") : "-"}
          maxLengthValue={50}
        />)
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
