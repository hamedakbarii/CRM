import { useEffect } from "react";

import MuiTable from "@/shared/ui/table/muiTable";
import { PopoverCol } from "@/shared/ui/popoverCol";

import { useTicketsCtx } from "../context/hooks";

import { IColumn } from "@/shared/ui/table/muiTable";
import { IGetTicketsResponse } from "../../services/models/getTickets";
import moment from "jalali-moment";
import { BadgeUI } from "@/shared/ui/badgeUI";
import {
  CustomerRoutes,
  CustomerRoutesLabel,
} from "@/app/routes/privateRoutes/customer/types";
// import { Navigate } from "react-router-dom";
import { useTabCtx } from "@/app/providers/tabProvider/hooks";
import { useAppSelector } from "@/app/store/hooks/useAppSelector";
import { useNavigate } from "react-router-dom";
import { TooltipUI } from "@/shared/ui/tooltipUI";
import { ICONS } from "@/shared/constants/icons";

export const Table = () => {
  const { userInfo } = useAppSelector((state) => state.user);
  // const [customerId, setCustomerId] = useState<number | null>()

  const Navigate = useNavigate();

  useEffect(() => {
    // setCustomerId(userInfo?.customerId)
  }, [userInfo]);

  const {
    states: { isLoading, ticketsList, selectedTicket, pageNumber, pageSize },
    actions: { setPageNumber, setPageSize, setSelectedTicket },
    handlers: { getTicketsList },
  } = useTicketsCtx();

  const {
    states: { tabItems },
    handlers: {
      //  onCloseTab,
      onNavigate,
    },
  } = useTabCtx();

  useEffect(() => {
    getTicketsList({});
  }, [pageNumber, pageSize]);

  const deleteHandler = () => {};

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
        />
      ),
    },
    {
      key: "title",
      dataIndex: "title",
      title: "عنوان",
      width: 400,
      render: (v, r) => (
        <div
          className="transition-all duration-300 hover:underline text-primary-darker"
          onClick={() => {
            const path = `${CustomerRoutes.Tickets}/${r.id}`;
            const exist = tabItems.find((t) => t.path === path);
            if (!exist) {
              onNavigate({
                title: `${CustomerRoutesLabel[CustomerRoutes.TicketsAnswer]} ${v}`,
                path,
              });
            } else {
              Navigate(path);
            }
          }}
        >
          <span>{v}</span>
        </div>
      ),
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
            label={
              v === 0
                ? "باز"
                : v === 1
                  ? "درحال انجام"
                  : v === 2
                    ? "انجام شده"
                    : v === 3
                      ? "بسته شده"
                      : "-"
            }
            varriant={
              v === 0
                ? "primary"
                : v === 1
                  ? "error"
                  : v === 2
                    ? "success"
                    : v === 3
                      ? "inherit"
                      : "inherit"
            }
          />
        </div>
      ),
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
        />
      ),
    },
    {
      key: "lastResponseDate",
      dataIndex: "lastResponseDate",
      title: "تاریخ آخرین پاسخ",
      width: 150,
      render: () => (
        <div
          className="flex justify-center items-center"
          onClick={deleteHandler}
        >
          <TooltipUI title="حذف" placement="top">
            <ICONS.Remove size={17} className="text-red-500" />
          </TooltipUI>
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
