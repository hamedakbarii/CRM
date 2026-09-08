import { ICONS } from "@/shared/constants/icons";
import {
  toPersianTimes,
  ToShamsiDate,
} from "@/shared/lib/helper/dateTimeHelper";
import { BadgeUI } from "@/shared/ui/badgeUI";
import { ButtonUI } from "@/shared/ui/buttonUI";
import MuiTable, { IColumn } from "@/shared/ui/table/muiTable";
import { TooltipUI } from "@/shared/ui/tooltipUI";
import { useSalesProspectNotesCtx } from "../context/hooks";
import { useParams } from "react-router-dom";
import { useCallback, useEffect, useState } from "react";
import { deleteProspectNote } from "../../services";
import { DialogUI } from "@/shared/ui/dialogUI";
import { SubmitButtons } from "@/shared/ui/submitButtons";
import toast from "react-hot-toast";
import MentionContent from "@/shared/ui/mentionContent";
import EditProspectNote from "./editProspectNote";

export const Table = ({ canManage }: { canManage: boolean }) => {
  const {
    states: { actions, selectedNote, notesVersion },
    actions: { setSelectedNote, setActions },
    handlers: { getProspectNotesList },
  } = useSalesProspectNotesCtx();

  const params = useParams();
  const prospectId = Number(params.salesProspectId);

  const [prospectNotesList, setProspectNotesList] = useState<any>();

  const refreshProspectNotes = useCallback(async () => {
    if (!prospectId) return;

    const response = await getProspectNotesList(prospectId);
    setProspectNotesList(response?.data?.list ?? response?.list ?? []);
  }, [getProspectNotesList, prospectId]);

  useEffect(() => {
    const fetchData = async () => {
      try {
        await refreshProspectNotes();
      } catch (err) {
        console.log(err);
      }
    };

    fetchData();
  }, [notesVersion, refreshProspectNotes]);

  const closeDeleteDialog = () => {
    setActions((prev) => ({ ...prev, delete: false }));
  };

  const handleRemove = async () => {
    if (!prospectId) {
      toast.error("شناسه سرنخ یافت نشد");
      return;
    }

    if (!selectedNote?.id) {
      toast.error("یادداشتی انتخاب نشده است");
      return;
    }

    try {
      await deleteProspectNote(selectedNote.id);
      await refreshProspectNotes();
      setSelectedNote(undefined);
      toast.success("یادداشت با موفقیت حذف شد");
      closeDeleteDialog();
    } catch (err) {
      console.log(err);
      toast.error("خطا در حذف یادداشت");
    }
  };

  const columns: IColumn<any["list"][number]>[] = [
    {
      key: "createDate",
      dataIndex: "createDate",
      title: "تاریخ ایجاد",
      width: 100,
      render: (v, r) => (
        <div className="flex justify-center items-center gap-2">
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
      render: (v, r) =>
        canManage ? (
          <button
            type="button"
            onClick={(e) => {
              e.preventDefault();
              e.stopPropagation();

              setSelectedNote(r);
              setActions((prev) => ({
                ...prev,
                edit: true,
              }));
            }}
            className="hover:underline cursor-pointer text-primary-dark"
          >
            <MentionContent
              html={v}
              className="block max-w-full overflow-hidden text-ellipsis whitespace-nowrap text-right"
            />
          </button>
        ) : (
          <MentionContent
            html={v}
            className="block max-w-full overflow-hidden text-ellipsis whitespace-nowrap text-right"
          />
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
          <span>{ToShamsiDate(v)}</span>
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
      render: (_, r) =>
        canManage ? (
          <div className="flex justify-center gap-2">
            <TooltipUI title="حذف">
              <ButtonUI
                loading={false}
                className="!min-w-fit !p-1 !bg-transparent !border-none !shadow-none"
                onClick={(e) => {
                  e.preventDefault();
                  e.stopPropagation();

                  setSelectedNote(r);
                  setActions((prev) => ({
                    ...prev,
                    delete: true,
                  }));
                }}
              >
                <ICONS.Remove className="text-rose-600 size-4 cursor-pointer" />
              </ButtonUI>
            </TooltipUI>
          </div>
        ) : null,
    },
  ];

  return (
    <div className="min-w-0">
      <MuiTable
        // loading={isLoading}
        rowKey="id"
        columns={columns}
        selectedRow={selectedNote}
        data={prospectNotesList ?? []}
        boxProps={{ className: "!h-auto !min-h-0 !overflow-visible" }}
        tableContainerProps={{
          className: "!relative !w-full !mb-0 !overflow-visible",
        }}
        // pageNumber={salesProspectActivitiesList?.pagination.pageNumber}
        // totalPages={salesProspectActivitiesList?.pagination.totalPages}
        // totalCount={salesProspectActivitiesList?.pagination.totalCount}
        // pageSize={salesProspectActivitiesList?.pagination.pageSize}
        onClick={setSelectedNote}
        // onPaginationLoad={(pn, ps) => {
        //   setPageNumber(pn + 1);
        //   setPageSize(ps);
        // }}
      />

      <DialogUI
        open={actions.delete}
        title="حذف یادداشت"
        onClose={closeDeleteDialog}
        maxWidth="sm"
      >
        <div className="p-4">
          <div className="mb-6 text-center">
            <div className="text-4xl mb-4">⚠️</div>
            <h3 className="text-lg font-semibold text-gray-900 mb-2">
              آیا از حذف این یادداشت اطمینان دارید؟
            </h3>
            <p className="text-xs text-red-500 mt-2">
              توجه: این عملیات غیرقابل بازگشت است!
            </p>
          </div>
          <form
            onSubmit={(e) => {
              e.preventDefault();
              handleRemove();
            }}
          >
            <SubmitButtons
              submitLabel="حذف"
              cancelLabel="انصراف"
              onCancel={closeDeleteDialog}
            />
          </form>
        </div>
      </DialogUI>

      {actions.edit && <EditProspectNote />}
    </div>
  );
};
