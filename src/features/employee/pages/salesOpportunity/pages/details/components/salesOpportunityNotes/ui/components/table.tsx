import toast from "@/shared/ui/toast";
import { useConfirm } from "@/app/providers/confirm/useConfirm";
import { TooltipUI } from "@/shared/ui/tooltipUI";
import { ButtonUI } from "@/shared/ui/buttonUI";
import { ICONS } from "@/shared/constants/icons";
import { useSalesOpportunityNotesCtx } from "../context/hooks";
import { deleteOpportunityNote } from "../../services";
import EditNoteModal from "./editOpportunityNoteModal";
import MentionContent from "@/shared/ui/mentionContent";
import { NoteAttachments } from "@/shared/ui/noteAttachments";
import { useState } from "react";
import TimeAgo from "react-timeago";
import { makeIntlFormatter } from "react-timeago/defaultFormatter";
import { useAppSelector } from "@/app/store/hooks/useAppSelector";

export const Table = ({
  data,
  salesOpportunityId,
}: {
  data: any;
  salesOpportunityId: number;
}) => {
  const {
    states: { edit },
    actions: { setSelectedNote, setEdit, setReplyTo },
    handlers: { getOpportunityNotesList },
  } = useSalesOpportunityNotesCtx();

  const INITIAL_VISIBLE_COUNT = 4;
  const notes = Array.isArray(data?.list)
    ? data.list
    : Array.isArray(data)
      ? data
      : [];
  const hasMore = notes.length > INITIAL_VISIBLE_COUNT;
  const [showMore, setShowMore] = useState(false);
  const visibleNotes = showMore ? notes : notes.slice(0, INITIAL_VISIBLE_COUNT);
  const formatter = makeIntlFormatter({ locale: "fa-IR" });
  const { userInfo } = useAppSelector((state) => state.user);

  const confirm = useConfirm();

  const handleRemove = async (noteId: number) => {
    await confirm({
      description: "آیا از حذف این یادداشت مطمئنید؟",
    }).then(async () => {
      const res = await deleteOpportunityNote(noteId);
      if (!res) return;

      const { data } = res;
      toast.success(data);
      setSelectedNote(null);
      await getOpportunityNotesList(salesOpportunityId);
    });
  };

  return (
    <div className="min-w-0">
      <div className="flex flex-col gap-3">
        {visibleNotes?.length ? (
          visibleNotes.map((note: any) => {
            const isOwnNote =
              Number(note.employeeId) === Number(userInfo?.employeeId);

            return (
              <article
                key={note.id}
                className="gap-2 rounded-lg border border-slate-200 bg-white p-4 shadow-sm transition-colors hover:border-slate-300"
              >
                <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
                  <div className="flex gap-2 items-start">
                    <ICONS.User
                      size={30}
                      className="text-slate-500 border rounded-full"
                    />
                    <button
                      type="button"
                      className="min-w-0 flex-1 overflow-hidden text-right text-slate-700 hover:text-primary-dark"
                    >
                      <MentionContent
                        html={note.content}
                        className="block w-full whitespace-pre-wrap break-all text-sm leading-7"
                      />
                    </button>
                  </div>

                  {/* Actions */}
                  <div className="flex w-20 shrink-0 items-center justify-end">
                    {isOwnNote && (
                      <>
                        <TooltipUI title="ویرایش">
                          <ButtonUI
                            loading={false}
                            className="!min-w-fit !self-end !p-1 !bg-transparent !border-none !shadow-none sm:!self-start"
                            onClick={() => {
                              setSelectedNote(note);
                              setEdit(true);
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
                              handleRemove(note.id);
                            }}
                          >
                            <ICONS.Remove className="text-rose-600 size-4 cursor-pointer" />
                          </ButtonUI>
                        </TooltipUI>
                      </>
                    )}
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
                  </div>
                </div>

                <NoteAttachments files={note.files ?? note.attachments} />

                <div className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-2 border-t border-slate-100 pt-3 text-xs text-slate-500 opacity-50 duration-300 hover:opacity-100">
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
            );
          })
        ) : (
          <div className="rounded-lg border border-dashed border-slate-300 px-4 py-8 text-center text-sm text-slate-500">
            یادداشتی برای این فرصت ثبت نشده است.
          </div>
        )}
      </div>

      {hasMore && (
        <div
          className="text-center text-sm text-primary-dark cursor-pointer mt-5"
          onClick={() => setShowMore((prev) => !prev)}
        >
          <span>{showMore ? "نمایش کمتر" : "نمایش بیشتر.."}</span>
        </div>
      )}

      {edit && <EditNoteModal salesOpportunityId={salesOpportunityId} />}
    </div>
  );
};
