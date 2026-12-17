import Editor from "react-textflux";
import "react-textflux/dist/react-textflux.css";

import { cn } from "@/shared/lib";
import { ICONS } from "@/shared/constants/icons";

import "./notesEditor.css";

interface IPageEditorProps {
  noteTitle?: string;
  sectionTitle?: string;
  pageTitle: string;
  onPageTitleChange: (value: string) => void;
  content: string;
  onContentChange: (value: string) => void;
  isLoading: boolean;
  isSaving: boolean;
  isDirty: boolean;
  onSave: () => void;
}

const PageEditor = ({
  noteTitle,
  sectionTitle,
  pageTitle,
  onPageTitleChange,
  content,
  onContentChange,
  isLoading,
  isSaving,
  isDirty,
  onSave,
}: IPageEditorProps) => {
  return (
    <section className="flex h-full min-h-0 min-w-[420px] flex-1 flex-col overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm">
      {/* header */}
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-100 bg-slate-50/80 px-4 py-2.5">
        <div className="flex min-w-0 items-center gap-2 text-xs text-slate-500">
          <ICONS.Description className="size-4 shrink-0 text-primary-dark" />
          <span className="truncate font-semibold text-primary-dark">
            {noteTitle}
          </span>
          {sectionTitle && (
            <>
              <ICONS.ChevronLeft className="size-3.5 shrink-0 text-slate-300" />
              <span className="truncate">{sectionTitle}</span>
            </>
          )}
          {pageTitle && (
            <>
              <ICONS.ChevronLeft className="size-3.5 shrink-0 text-slate-300" />
              <span className="truncate text-slate-600">{pageTitle}</span>
            </>
          )}
        </div>

        <div className="flex items-center gap-2">
          <span
            className={cn(
              "text-[11px]",
              isDirty ? "text-amber-600" : "text-slate-400",
            )}
          >
            {isSaving
              ? "در حال ذخیره..."
              : isDirty
                ? "تغییرات ذخیره نشده"
                : "همه تغییرات ذخیره شده"}
          </span>

          <button
            type="button"
            onClick={onSave}
            disabled={isSaving || isLoading || !isDirty}
            className="flex cursor-pointer items-center gap-1.5 rounded-lg bg-primary px-3 py-1.5 text-xs font-semibold text-white transition-colors hover:bg-primary-dark disabled:cursor-not-allowed disabled:opacity-50"
          >
            {isSaving ? (
              <ICONS.Loader className="size-4 animate-spin" />
            ) : (
              <ICONS.Save className="size-4" />
            )}
            ذخیره
          </button>
        </div>
      </div>

      {/* title + editor */}
      <div className="flex min-h-0 flex-1 flex-col gap-3 overflow-y-auto p-4">
        <input
          value={pageTitle}
          onChange={(event) => onPageTitleChange(event.target.value)}
          placeholder="عنوان صفحه"
          disabled={isLoading}
          className="w-full border-b border-slate-200 bg-transparent pb-2 text-lg font-bold text-slate-800 outline-none transition-colors placeholder:text-slate-300 focus:border-primary disabled:opacity-60"
        />

        {isLoading ? (
          <div className="flex min-h-75 flex-1 items-center justify-center gap-2 text-sm text-slate-400">
            <ICONS.Loader className="size-5 animate-spin" />
            در حال دریافت محتوای صفحه...
          </div>
        ) : (
          <div className="notes-editor">
            <Editor
              theme="light"
              value={content}
              onChange={onContentChange}
              placeholder="متن یادداشت خود را اینجا بنویسید..."
            />
          </div>
        )}
      </div>
    </section>
  );
};

export default PageEditor;
