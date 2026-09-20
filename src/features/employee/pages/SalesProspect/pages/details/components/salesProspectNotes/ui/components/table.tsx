import { ICONS } from "@/shared/constants/icons";
import TimeAgo from "react-timeago";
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
import { NoteAttachments } from "@/shared/ui/noteAttachments";
import { useAppSelector } from "@/app/store/hooks/useAppSelector";
import { makeIntlFormatter } from "react-timeago/defaultFormatter";

export const Table = ({ canManage }: { canManage: boolean }) => {
  const {
    states: { actions, selectedNote, notesVersion },
    actions: { setSelectedNote, setActions, setReplyTo },
    handlers: { getProspectNotesList },
  } = useSalesProspectNotesCtx();

  const [prospectNotesList, setProspectNotesList] = useState<any>();
  const [showMore, setShowMore] = useState(false);
  const { userInfo } = useAppSelector((state) => state.user);
  const formatter = makeIntlFormatter({ locale: "fa-IR" });

  const INITIAL_VISIBLE_COUNT = 4;
  const hasMore = (prospectNotesList?.length ?? 0) > INITIAL_VISIBLE_COUNT;
  const params = useParams();
  const prospectId = Number(params.salesProspectId);
  const visibleNotes = showMore
    ? prospectNotesList
    : prospectNotesList?.slice(0, INITIAL_VISIBLE_COUNT);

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
      <div className="flex flex-col gap-4 ">
        {visibleNotes?.length ? (
          visibleNotes.map((note: any) => (
            <article
              key={note.id}
              className="rounded-lg  bg-white px-2 shadow-sm transition-colors hover:border-slate-300 "
            >
              <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between pt-2">
                <div className="flex min-w-0 flex-1 items-start gap-2">
                  <ICONS.User
                    size={30}
                    className="text-slate-500 border rounded-full"
                  />
                  <button
                    type="button"
                    className="min-w-0 flex-1 overflow-hidden text-right text-slate-700"
                  >
                    <MentionContent
                      html={note.content}
                      className="block w-full whitespace-pre-wrap break-all text-sm leading-7"
                    />
                  </button>
                </div>

                {/* Actions */}
                <div className="flex w-20 items-center justify-end">
                  {canManage &&
                    Number(note.employeeId) ===
                      Number(userInfo?.employeeId) && (
                      <>
                        <TooltipUI title="ویرایش">
                          <ButtonUI
                            loading={false}
                            className="!min-w-fit !self-end !p-1 !bg-transparent !border-none !shadow-none sm:!self-start"
                            onClick={(e) => {
                              e.preventDefault();
                              e.stopPropagation();

                              setSelectedNote(note);
                              setActions((prev) => ({ ...prev, edit: true }));
                            }}
                          >
                            <ICONS.Edit className="text-sky-600 size-4 cursor-pointer" />
                          </ButtonUI>
                        </TooltipUI>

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
                      </>
                    )}
                  {canManage && (
                    <TooltipUI title="پاسخ">
                      <ButtonUI
                        loading={false}
                        className="!min-w-fit !self-end !p-1 !bg-transparent !border-none !shadow-none sm:!self-start"
                        onClick={(e) => {
                          e.preventDefault();
                          e.stopPropagation();
                          setReplyTo(note);
                        }}
                      >
                        <ICONS.Reply className="text-blue-600 size-4 cursor-pointer" />
                      </ButtonUI>
                    </TooltipUI>
                  )}
                </div>
              </div>

              <NoteAttachments files={note.files ?? note.attachments} />

              {/* Note Metadata */}
              <div className="mt-3 flex flex-wrap items-center gap-x-2 gap-y-2 border-t border-slate-100 py-1 text-xs text-slate-500 opacity-50 duration-300 hover:opacity-100">
                <span>{note.employeeFullName || "-"}</span>
                {/* <span>
                  {toPersianTimes(note.creteTime)} -{" "}
                  {ToShamsiDate(note.createDate)}
                </span> */}

                {/* <span>
                  ویرایش: {toPersianTimes(note.updateTime)} -{" "}
                  {ToShamsiDate(note.updateDate)}
                </span> */}

                <div className="bg-gray-200 border border-gray-300 px-2 py-0.3 rounded-sm text-xs text-gray-700">
                  <TimeAgo
                    date={
                      note.updateDate && note.updateTime
                        ? new Date(`${note.updateDate}T${note.updateTime}`)
                        : new Date()
                    }
                    formatter={formatter}
                  />
                </div>
              </div>
            </article>
          ))
        ) : (
          <div className="rounded-lg border border-dashed border-slate-300 px-4 py-8 text-center text-sm text-slate-500">
            یادداشتی برای این سرنخ ثبت نشده است.
          </div>
        )}

        {hasMore && (
          <div
            className="text-center text-sm text-primary-dark cursor-pointer"
            onClick={() => setShowMore((prev) => !prev)}
          >
            <span>{showMore ? "نمایش کمتر" : "نمایش بیشتر.."}</span>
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
