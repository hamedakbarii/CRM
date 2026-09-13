import { useEffect, useState } from "react";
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
import { useTabCtx } from "@/app/providers/tabProvider/hooks";
import { useNavigate } from "react-router-dom";
// import { TooltipUI } from "@/shared/ui/tooltipUI";
import { ICONS } from "@/shared/constants/icons";
import { deleteTicket } from "../../services";
import { DialogUI } from "@/shared/ui/dialogUI";
import { SubmitButtons } from "@/shared/ui/submitButtons";

export const Table = () => {
  const Navigate = useNavigate();

  const {
    states: { isLoading, ticketsList, selectedTicket, pageNumber, pageSize },
    actions: { setPageNumber, setPageSize, setSelectedTicket },
    handlers: { getTicketsList },
  } = useTicketsCtx();

  const {
    states: { tabItems },
    handlers: { onNavigate },
  } = useTabCtx();

  const [isShowDeleteModal, setIsShowDeleteModal] = useState(false);

  useEffect(() => {
    getTicketsList({});
  }, [pageNumber, pageSize]);

  const deleteHandler = async () => {
    if (!selectedTicket) return;

    await deleteTicket(selectedTicket?.id);
  };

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
    // {
    //   key: "",
    //   dataIndex: "",
    //   title: "عملیات",
    //   width: 150,
    //   render: () => (
    //     <div
    //       className="flex justify-center items-center"
    //       onClick={() => {
    //         setIsShowDeleteModal(true);
    //       }}
    //     >
    //       <TooltipUI title="حذف" placement="top">
    //         <ICONS.Remove size={17} className="text-red-500" />
    //       </TooltipUI>
    //     </div>
    //   ),
    // },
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

      {isShowDeleteModal && (
        <DialogUI
          title="حذف تیکت"
          open
          onClose={() => {
            setIsShowDeleteModal(false);
          }}
        >
          <div className="py-4">
            <div className="flex flex-col items-center justify-center gap-3">
              <div className="w-16 h-16 rounded-full bg-red-100 flex items-center justify-center">
                <ICONS.Remove size={32} className="text-red-600" />
              </div>

              <div className="text-center">
                <h3 className="text-lg font-semibold text-gray-900">
                  آیا از حذف این تیکت اطمینان دارید؟
                </h3>
                <p className="mt-1 text-sm text-gray-500">
                  این عمل غیرقابل بازگشت است و تمام اطلاعات مرتبط با این حساب
                  حذف خواهد شد.
                </p>
              </div>
            </div>

            <div className="mt-6 flex justify-center gap-3">
              <SubmitButtons
                submitLabel="حذف"
                onCancel={() => {
                  setIsShowDeleteModal(false);
                }}
                onSubmit={deleteHandler}
              />
            </div>
          </div>
        </DialogUI>
      )}
    </div>
  );
};
