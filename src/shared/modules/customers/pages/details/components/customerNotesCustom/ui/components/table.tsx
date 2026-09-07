import { useEffect } from "react";

import {
  toPersianTimes,
  ToShamsiDate,
} from "@/shared/lib/helper/dateTimeHelper";
import { deleteCustomerNote } from "@/shared/modules/customerNotes/services";

import toast from "@/shared/ui/toast";
import MuiTable from "@/shared/ui/table/muiTable";
import { useConfirm } from "@/app/providers/confirm/useConfirm";

import { useCustomerNotesCtx } from "../context/hooks";
import { EditCustomerNote } from "./editCustomerNote";

import { IColumn } from "@/shared/ui/table/muiTable";
import { IGetCustomerNotesResponse } from "@/shared/modules/customerNotes/services/models/getCustomerNotes";
import { TooltipUI } from "@/shared/ui/tooltipUI";
import { ButtonUI } from "@/shared/ui/buttonUI";
import { ICONS } from "@/shared/constants/icons";
import { BadgeUI } from "@/shared/ui/badgeUI";
import MentionContent from "@/shared/ui/mentionContent";

export const Table = () => {
  const {
    states: {
      isLoading,
      customerNotesList,
      selectedCustomerNote,
      pageNumber,
      pageSize,
      actions,
      // customerNote,
    },
    actions: {
      setPageNumber,
      setPageSize,
      setSelectedCustomerNote,
      setActions,
      setCustomerNote,
    },
    handlers: { getCustomerNotesList, getCustomerNoteById },
  } = useCustomerNotesCtx();

  const confirm = useConfirm();

  const handleRemove = async (id: number) => {
    await confirm({
      description: "آیا از حذف این یادداشت مطمئنید؟",
    }).then(async () => {
      const res = await deleteCustomerNote(id);
      if (!res) return;

      const { data } = res;
      toast.success(data);
      getCustomerNotesList({});
      setSelectedCustomerNote(null);
    });
  };

  useEffect(() => {
    getCustomerNotesList({});
  }, [pageNumber, pageSize]);

  const columns: IColumn<IGetCustomerNotesResponse["list"][number]>[] = [
    {
      key: "createDate",
      dataIndex: "createDate",
      title: "تاریخ ایجاد",
      width: 100,
      render: (v, r) => (
        <div className="flex gap-2 justify-center items-center">
          <span>{toPersianTimes(r.creteTime)}</span>
          <span>{ToShamsiDate(v)}</span>
        </div>
      ),
    },
    {
      key: "content",
      dataIndex: "content",
      title: "متن",
      width: 600,
      render: (v, r) => (
        <button
          type="button"
          onClick={(e) => {
            e.preventDefault();
            e.stopPropagation();

            setSelectedCustomerNote(r);
            setActions((prev) => ({
              ...prev,
              edit: true,
            }));
            getCustomerNoteById(r.customerNoteId);
          }}
          className="hover:underline cursor-pointer text-primary-dark"
        >
          <MentionContent
            html={v}
            className="block max-w-full overflow-hidden text-ellipsis whitespace-nowrap text-right"
          />
        </button>
      ),
    },
    {
      key: "employeeFullName",
      dataIndex: "employeeFullName",
      title: "نام کارمند",
      width: 150,
    },
    {
      key: "updateDate",
      dataIndex: "updateDate",
      title: "تاریخ ویرایش",
      width: 150,
      render: (v, r) => (
        <div className="flex gap-2 justify-center items-center">
          <span>{toPersianTimes(r.updateTime)}</span>
          <span>{v ? ToShamsiDate(v) : "-"}</span>
        </div>
      ),
    },
    {
      key: "haveFiles",
      dataIndex: "haveFiles",
      title: "پیوست",
      width: 70,
      render: (v: boolean) => (
        <div className="flex justify-center">
          <BadgeUI
            label={v ? "دارد" : "ندارد"}
            varriant={v ? "success" : "inherit"}
          />
        </div>
      ),
    },
    {
      key: "customerNoteId",
      dataIndex: "customerNoteId",
      title: "عملیات",
      width: 80,
      render: (_, r) => (
        <div className="flex justify-center gap-2">
          {/* <TooltipUI title="ویرایش">
            <ButtonUI
              disabled={false}
              className="!min-w-fit !p-1 !bg-transparent !border-none !shadow-none"
              onClick={(e) => {
                e.preventDefault();
                e.stopPropagation();

                setSelectedCustomerNote(r);
                setActions((prev) => ({
                  ...prev,
                  edit: true,
                }));
                getCustomerNoteById(r.customerNoteId);
              }}
            >
              <ICONS.Edit className="text-sky-600 size-4 cursor-pointer" />
            </ButtonUI>
          </TooltipUI> */}
          <TooltipUI title="حذف">
            <ButtonUI
              loading={false}
              className="!min-w-fit !p-1 !bg-transparent !border-none !shadow-none"
              onClick={(e) => {
                e.preventDefault();
                e.stopPropagation();

                setSelectedCustomerNote(r);
                handleRemove(r.id);
              }}
            >
              <ICONS.Remove className="text-rose-600 size-4 cursor-pointer" />
            </ButtonUI>
          </TooltipUI>
        </div>
      ),
    },
  ];

  return (
    <div className="h-full">
      <MuiTable
        loading={isLoading}
        rowKey={"id" as any}
        columns={columns}
        selectedRow={selectedCustomerNote}
        data={customerNotesList?.list ?? []}
        pageNumber={customerNotesList?.pagination.pageNumber}
        totalPages={customerNotesList?.pagination.totalPages}
        totalCount={customerNotesList?.pagination.totalCount}
        pageSize={customerNotesList?.pagination.pageSize}
        disableInternalScroll
        onClick={setSelectedCustomerNote}
        onPaginationLoad={(pn, ps) => {
          setPageNumber(pn + 1);
          setPageSize(ps);
        }}
      />

      {actions.edit && (
        <EditCustomerNote
          onClose={() => {
            setActions((prev) => ({
              ...prev,
              edit: false,
            }));
            setSelectedCustomerNote(null);
            setCustomerNote(null);
          }}
        />
      )}
    </div>
  );
};
