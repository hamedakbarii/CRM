import {
  toPersianTimes,
  ToShamsiDate,
} from "@/shared/lib/helper/dateTimeHelper";

import toast from "@/shared/ui/toast";
import { useConfirm } from "@/app/providers/confirm/useConfirm";

import { TooltipUI } from "@/shared/ui/tooltipUI";
import { ButtonUI } from "@/shared/ui/buttonUI";
import { ICONS } from "@/shared/constants/icons";
import { BadgeUI } from "@/shared/ui/badgeUI";
import { useSalesOpportunityNotesCtx } from "../context/hooks";
import { deleteOpportunityNote } from "../../services";
import EditNoteModal from "./editOpportunityNoteModal";
import MentionContent from "@/shared/ui/mentionContent";
import { NoteAttachments } from "@/shared/ui/noteAttachments";

export const Table = ({
  data,
  salesOpportunityId,
}: {
  data: any;
  salesOpportunityId: number;
}) => {
  const {
    states: { edit },
    actions: { setSelectedNote, setEdit },
    handlers: { getOpportunityNotesList },
  } = useSalesOpportunityNotesCtx();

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
        {data?.list?.length ? (
          data.list.map((note: any) => (
            <article
              key={note.id}
              className="rounded-lg border border-slate-200 bg-white p-4 shadow-sm transition-colors hover:border-slate-300"
            >
              <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
                <button
                  type="button"
                  onClick={() => {
                    setSelectedNote(note);
                    setEdit(true);
                  }}
                  className="min-w-0 flex-1 text-right text-slate-700 hover:text-primary-dark"
                >
                  <MentionContent
                    html={note.content}
                    className="block whitespace-pre-wrap break-words text-sm leading-7"
                  />
                </button>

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
              </div>

              <div className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-2 border-t border-slate-100 pt-3 text-xs text-slate-500 opacity-50 duration-300 hover:opacity-100">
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
              <NoteAttachments files={note.files ?? note.attachments} />
            </article>
          ))
        ) : (
          <div className="rounded-lg border border-dashed border-slate-300 px-4 py-8 text-center text-sm text-slate-500">
            یادداشتی برای این فرصت ثبت نشده است.
          </div>
        )}
      </div>
      {edit && <EditNoteModal salesOpportunityId={salesOpportunityId} />}
    </div>
  );
};
