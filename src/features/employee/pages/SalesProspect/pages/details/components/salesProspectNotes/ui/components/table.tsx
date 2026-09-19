import { ICONS } from "@/shared/constants/icons";
import {
  toPersianTimes,
  ToShamsiDate,
} from "@/shared/lib/helper/dateTimeHelper";
import { BadgeUI } from "@/shared/ui/badgeUI";
import { ButtonUI } from "@/shared/ui/buttonUI";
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

  return (
    <div className="min-w-0">
      <div className="flex flex-col gap-3">
        {prospectNotesList?.length ? (
          prospectNotesList.map((note: any) => (
            <article
              key={note.id}
              className="rounded-lg border border-slate-200 bg-white p-4 shadow-sm transition-colors hover:border-slate-300"
            >
              <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
                {canManage ? (
                  <button
                    type="button"
                    onClick={() => {
                      setSelectedNote(note);
                      setActions((prev) => ({ ...prev, edit: true }));
                    }}
                    className="min-w-0 flex-1 text-right text-slate-700 hover:text-primary-dark"
                  >
                    <MentionContent
                      html={note.content}
                      className="block whitespace-pre-wrap break-words text-sm leading-7"
                    />
                  </button>
                ) : (
                  <MentionContent
                    html={note.content}
                    className="block min-w-0 flex-1 whitespace-pre-wrap break-words text-right text-sm leading-7 text-slate-700"
                  />
                )}

                {canManage && (
                  <TooltipUI title="حذف">
                    <ButtonUI
                      loading={false}
                      className="!min-w-fit !self-end !p-1 !bg-transparent !border-none !shadow-none sm:!self-start"
                      onClick={(e) => {
                        e.preventDefault();
                        e.stopPropagation();

                        setSelectedNote(note);
                        setActions((prev) => ({ ...prev, delete: true }));
                      }}
                    >
                      <ICONS.Remove className="text-rose-600 size-4 cursor-pointer" />
                    </ButtonUI>
                  </TooltipUI>
                )}
              </div>

              <div className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-2 border-t border-slate-100 pt-3 text-xs text-slate-500">
                <span>{note.employeeFullName || "-"}</span>
                <span>
                  {toPersianTimes(note.creteTime)} -{" "}
                  {ToShamsiDate(note.createDate)}
                </span>
                {note.updateDate && (
                  <span>
                    ویرایش: {toPersianTimes(note.updateTime)} -{" "}
                    {ToShamsiDate(note.updateDate)}
                  </span>
                )}
                <BadgeUI
                  label={note.haveFiles ? "پیوست دارد" : "بدون پیوست"}
                  varriant={note.haveFiles ? "success" : "inherit"}
                />
              </div>
            </article>
          ))
        ) : (
          <div className="rounded-lg border border-dashed border-slate-300 px-4 py-8 text-center text-sm text-slate-500">
            یادداشتی برای این سرنخ ثبت نشده است.
          </div>
        )}
      </div>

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
