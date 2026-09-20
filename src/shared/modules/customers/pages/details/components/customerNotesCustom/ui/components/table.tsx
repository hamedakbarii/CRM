import { useEffect, useState } from "react";
import { deleteCustomerNote } from "@/shared/modules/customerNotes/services";
import toast from "@/shared/ui/toast";
import { useConfirm } from "@/app/providers/confirm/useConfirm";
import { useCustomerNotesCtx } from "../context/hooks";
import { EditCustomerNote } from "./editCustomerNote";
import { TooltipUI } from "@/shared/ui/tooltipUI";
import { ButtonUI } from "@/shared/ui/buttonUI";
import { ICONS } from "@/shared/constants/icons";
import MentionContent from "@/shared/ui/mentionContent";
import { NoteAttachments } from "@/shared/ui/noteAttachments";
import TimeAgo from "react-timeago";
import { makeIntlFormatter } from "react-timeago/defaultFormatter";

export const Table = () => {
  const {
    states: {
      customerNotesList,
      pageNumber,
      pageSize,
      actions,
      // customerNote,
    },
    actions: { setSelectedCustomerNote, setActions, setCustomerNote },
    handlers: { getCustomerNotesList, getCustomerNoteById },
  } = useCustomerNotesCtx();

  const [showMore, setShowMore] = useState(false);

  const INITIAL_VISIBLE_COUNT = 4;
  const hasMore =
    (customerNotesList?.list?.length ?? 0) > INITIAL_VISIBLE_COUNT;
  const visibleNotes = showMore
    ? customerNotesList?.list
    : customerNotesList?.list?.slice(0, INITIAL_VISIBLE_COUNT);
  const formatter = makeIntlFormatter({ locale: "fa-IR" });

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

  return (
    <div className="h-full">
      <div className="flex flex-col gap-3">
        {visibleNotes?.length ? (
          visibleNotes.map((note) => (
            <article
              key={note.customerNoteId ?? note.id}
              className="rounded-lg border border-slate-200 bg-white p-4 shadow-sm transition-colors hover:border-slate-300"
            >
              <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
                <button
                  type="button"
                  // onClick={() => {
                  //   setSelectedCustomerNote(note);
                  //   setActions((prev) => ({ ...prev, edit: true }));
                  //   getCustomerNoteById(note.customerNoteId ?? note.id);
                  // }}
                  className="flex gap-2 items-start min-w-0 flex-1 text-right text-slate-700 "
                >
                  <ICONS.User
                    size={30}
                    className="text-slate-500 border rounded-full"
                  />

                  <MentionContent
                    html={note.content}
                    className="block whitespace-pre-wrap break-words text-sm leading-7"
                  />
                </button>

                <TooltipUI title="ویرایش">
                  <ButtonUI
                    loading={false}
                    className="!min-w-fit !self-end !p-1 !bg-transparent !border-none !shadow-none sm:!self-start"
                    onClick={() => {
                      setSelectedCustomerNote(note);
                      setActions((prev) => ({ ...prev, edit: true }));
                      getCustomerNoteById(note.customerNoteId ?? note.id);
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

                      setSelectedCustomerNote(note);
                      handleRemove(note.id);
                    }}
                  >
                    <ICONS.Remove className="text-rose-600 size-4 cursor-pointer" />
                  </ButtonUI>
                </TooltipUI>
                <TooltipUI title="پاسخ">
                  <ButtonUI
                    loading={false}
                    className="!min-w-fit !self-end !p-1 !bg-transparent !border-none !shadow-none sm:!self-start"
                    onClick={(e) => {
                      e.preventDefault();
                      e.stopPropagation();

                      setSelectedCustomerNote(note);
                      handleRemove(note.id);
                    }}
                  >
                    <ICONS.Reply className="text-sky-600 size-4 cursor-pointer" />
                  </ButtonUI>
                </TooltipUI>
              </div>

              <div className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-2 border-t border-slate-100 pt-3 text-xs text-slate-500 opacity-50 duration-300 hover:opacity-100">
                <span>{note.employeeFullName || "-"}</span>
                {/* <span>
                  {toPersianTimes(note.creteTime)} -{" "}
                  {ToShamsiDate(note.createdAt)}
                </span>
                <span>
                  ویرایش: {toPersianTimes(note.updateTime)} -{" "}
                  {ToShamsiDate(note.updateTime)}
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
              <NoteAttachments
                files={(note as any).files ?? (note as any).attachments}
              />
            </article>
          ))
        ) : (
          <div className="rounded-lg border border-dashed border-slate-300 px-4 py-8 text-center text-sm text-slate-500">
            یادداشتی برای این مشتری ثبت نشده است.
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
