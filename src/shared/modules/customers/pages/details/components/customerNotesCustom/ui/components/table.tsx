import { useEffect } from "react";

import { ToShamsiDate } from "@/shared/lib/helper/dateTimeHelper";
import { deleteCustomerNote } from "@/shared/modules/customerNotes/services";

import toast from "@/shared/ui/toast";
import MuiTable from "@/shared/ui/table/muiTable";
import { PopoverCol } from "@/shared/ui/popoverCol";
import { useConfirm } from "@/app/providers/confirm/useConfirm";

import { useCustomerNotesCtx } from "../context/hooks";
import { EditCustomerNote } from "./editCustomerNote";

import { IColumn } from "@/shared/ui/table/muiTable";
import { IGetCustomerNotesResponse } from "@/shared/modules/customerNotes/services/models/getCustomerNotes";
import { TooltipUI } from "@/shared/ui/tooltipUI";
import { ButtonUI } from "@/shared/ui/buttonUI";
import { ICONS } from "@/shared/constants/icons";
import { BadgeUI } from "@/shared/ui/badgeUI";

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
    // console.log("hamed", response);
  }, [pageNumber, pageSize]);

  const columns: IColumn<IGetCustomerNotesResponse["list"][number]>[] = [
    {
      key: "createDate",
      dataIndex: "createDate",
      title: "تاریخ ایجاد",
      render: (v) => ToShamsiDate(v),
      width: 100,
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
          <PopoverCol title={v} maxLengthValue={50} />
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
      key: "editDate",
      dataIndex: "editDate",
      title: "تاریخ ویرایش",
      render: (v) => (v ? ToShamsiDate(v) : "-"),
      width: 150,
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
