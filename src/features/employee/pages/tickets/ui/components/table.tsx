import { useEffect, useState } from "react"; // Import useState

import MuiTable from "@/shared/ui/table/muiTable";
import { PopoverCol } from "@/shared/ui/popoverCol";
import { TooltipUI } from "@/shared/ui/tooltipUI";
import { ButtonUI } from "@/shared/ui/buttonUI";

import { useTicketsCtx } from "../context/hooks";
import { EditTicket } from "./editTicket";
import { ICONS } from "@/shared/constants/icons";

import { IColumn } from "@/shared/ui/table/muiTable";
import { IGetTicketsResponse } from "../../services/models/getTickets";
import moment from "jalali-moment";
import { BadgeUI } from "@/shared/ui/badgeUI";
import {
  EmployeeRoutes,
  EmployeeRoutesLabel,
} from "@/app/routes/privateRoutes/employee/types";
import { useTabCtx } from "@/app/providers/tabProvider/hooks";
import { useNavigate } from "react-router-dom";

export const Table = () => {
  const {
    states: {
      isLoading,
      ticketsList,
      selectedTicket,
      pageNumber,
      pageSize,
      ticket,
    },
    actions: { setPageNumber, setPageSize, setSelectedTicket, setTicket },
    handlers: { getTicketsList, getTicketById },
  } = useTicketsCtx();

  const {
    states: { tabItems },
    handlers: { onNavigate },
  } = useTabCtx();
  const navigate = useNavigate();

  const [reversedTicketsList, setReversedTicketsList] =
    useState<IGetTicketsResponse | null>(null);
  const [isEditOpen, setIsEditOpen] = useState(false);

  useEffect(() => {
    getTicketsList({});
  }, [pageNumber, pageSize]);

  useEffect(() => {
    if (ticketsList && ticketsList.list) {
      const reversedList = [...ticketsList.list].reverse();
      // eslint-disable-next-line react-hooks/set-state-in-effect
      setReversedTicketsList({
        ...ticketsList,
        list: reversedList,
      });
    } else {
      setReversedTicketsList(null);
    }
  }, [ticketsList]);

  const columns: IColumn<IGetTicketsResponse["list"][number]>[] = [
    {
      key: "isSeen",
      dataIndex: "isSeen",
      title: "",
      width: 50,
      render: (v) => (
        <div className="flex justify-center text-xs">
          {v === false && (
            <span
              className="w-3 h-3 rounded-full bg-blue-500 animate-pulse"
              title="خوانده نشده"
            />
          )}
        </div>
      ),
    },
    {
      key: "customerPicture",
      dataIndex: "customerPicture",
      title: "تصویر",
      width: 150,
      render: (v) => {
        const getImageSrc = (src: string) => {
          if (!src) return "";
          if (src.startsWith("data:image")) return src;
          return `data:image/jpeg;base64,${src}`;
        };

        return v ? (
          <div className="flex justify-center items-center">
            <img
              src={getImageSrc(v)}
              alt="تصویر مشتری"
              className="size-6 rounded-full object-cover border border-gray-300"
            />
          </div>
        ) : (
          <div className="flex justify-center items-center">
            <div className="size-6 rounded-full bg-gray-200 flex items-center justify-center text-gray-400">
              <svg
                xmlns="http://www.w3.org/2000/svg"
                className="h-5 w-5"
                fill="none"
                viewBox="0 0 24 24"
                stroke="currentColor"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z"
                />
              </svg>
            </div>
          </div>
        );
      },
    },
    {
      key: "createdAt",
      dataIndex: "createdAt",
      title: "تاریخ ایجاد",
      width: 150,
      render: (v) => (
        <PopoverCol
          title={v ? moment(v).format("jYYYY/jMM/jDD") : "-"}
          maxLengthValue={50}
          className="text-xs"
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
          className="transition-all duration-300 hover:underline text-xs"
          onClick={() => {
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
      render: (v) => (
        <PopoverCol title={v} maxLengthValue={50} className="text-xs" />
      ),
    },
    {
      key: "ticketStatus",
      dataIndex: "ticketStatus",
      title: "وضعیت",
      width: 250,
      render: (v) => (
        <div className="flex justify-center items-center text-xs">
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
      render: (v) => (
        <PopoverCol title={v} maxLengthValue={50} className="text-xs" />
      ),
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
          className="text-xs"
        />
      ),
    },
    {
      key: "actions",
      dataIndex: "id",
      title: "عملیات",
      width: 80,
      render: (_, r) => (
        <div className="flex justify-center">
          <TooltipUI title="ویرایش" placement="bottom">
            <ButtonUI
              disabled={isLoading}
              className="!min-w-fit !p-1 !bg-transparent !border-none !shadow-none opacity-70 hover:opacity-100 transition-all"
              onClick={(e) => {
                e.preventDefault();
                e.stopPropagation();

                setSelectedTicket(r);
                getTicketById(r.id);
                setIsEditOpen(true);
              }}
            >
              <ICONS.Edit className="text-sky-600 size-4" />
            </ButtonUI>
          </TooltipUI>
        </div>
      ),
    },
  ];

  const closeEdit = () => {
    setIsEditOpen(false);
    setSelectedTicket(null);
    setTicket(null);
  };

  return (
    <div className="h-full">
      <MuiTable
        loading={isLoading}
        rowKey="id"
        columns={columns}
        selectedRow={selectedTicket}
        data={reversedTicketsList?.list ?? []}
        pageNumber={reversedTicketsList?.pagination.pageNumber}
        totalPages={reversedTicketsList?.pagination.totalPages}
        totalCount={reversedTicketsList?.pagination.totalCount}
        pageSize={reversedTicketsList?.pagination.pageSize}
        onClick={setSelectedTicket}
        onPaginationLoad={(pn, ps) => {
          setPageNumber(pn + 1);
          setPageSize(ps);
        }}
      />

      {isEditOpen && ticket && <EditTicket onClose={closeEdit} />}
    </div>
  );
};
