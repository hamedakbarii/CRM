import { useCallback, useEffect, useRef, useState } from "react";

import { useConfirm } from "@/app/providers/confirm/useConfirm";
import { useAbortableCall } from "@/shared/hooks/useAbortableCall";
import useDebounce from "@/shared/hooks/useDebounce";
import { ToShamsiDate } from "@/shared/lib/helper/dateTimeHelper";
import { ICONS } from "@/shared/constants/icons";
import toast from "@/shared/ui/toast";

import {
  createNote,
  createPage,
  createPageContent,
  createSection,
  deleteNote,
  deletePage,
  deleteSection,
  getNotes,
  getPageContent,
  getPageContents,
  getPages,
  getSections,
  updateNote,
  updatePage,
  updatePageContent,
  updateSection,
} from "../services";
import type { INote, INotePage, INoteSection } from "../services/models";

import ListColumn from "./components/listColumn";
import PageEditor from "./components/pageEditor";

const findNewestByTitle = <T extends { id: number; title: string }>(
  list: T[],
  title: string,
) =>
  list
    .filter((item) => item.title === title)
    .sort((a, b) => b.id - a.id)[0];

interface IPageContentResult {
  contentId: number | null;
  pageTitle: string;
  html: string;
}

const NoteManagementPage = () => {
  const confirm = useConfirm();

  // ─── Notes ───────────────────────────────────────────────
  const [noteSearch, setNoteSearch] = useState("");
  const debouncedNoteSearch = useDebounce(noteSearch, 400);
  const [notes, setNotes] = useState<INote[]>([]);
  const [selectedNoteId, setSelectedNoteId] = useState<number | null>(null);
  const preferredNoteIdRef = useRef<number | null | undefined>(undefined);

  // ─── Sections ────────────────────────────────────────────
  const [sections, setSections] = useState<INoteSection[]>([]);
  const [selectedSectionId, setSelectedSectionId] = useState<number | null>(
    null,
  );
  const preferredSectionIdRef = useRef<number | null | undefined>(undefined);

  // ─── Pages ───────────────────────────────────────────────
  const [pages, setPages] = useState<INotePage[]>([]);
  const [selectedPageId, setSelectedPageId] = useState<number | null>(null);
  const pagesRef = useRef<INotePage[]>([]);
  const preferredPageIdRef = useRef<number | null | undefined>(undefined);

  // ─── Page content ────────────────────────────────────────
  const [contentId, setContentId] = useState<number | null>(null);
  const [pageTitle, setPageTitle] = useState("");
  const [savedPageTitle, setSavedPageTitle] = useState("");
  const [contentHtml, setContentHtml] = useState("");
  const [savedContentHtml, setSavedContentHtml] = useState("");
  const [isSavingContent, setIsSavingContent] = useState(false);

  // ─── Loaders ─────────────────────────────────────────────
  const fetchNotes = useCallback(
    async (search: string, { signal }: { signal: AbortSignal }) => {
      const res = await getNotes(
        { title: search, pageNumber: 1, pageSize: 100 },
        { signal },
      );
      return res.data?.list ?? [];
    },
    [],
  );

  const onNotesLoaded = useCallback((list: INote[]) => {
    setNotes(list);
    const preferred = preferredNoteIdRef.current;
    preferredNoteIdRef.current = undefined;
    setSelectedNoteId((prev) => {
      const candidate = preferred === undefined ? prev : preferred;
      if (candidate && list.some((note) => note.id === candidate)) {
        return candidate;
      }
      return list[0]?.id ?? null;
    });
  }, []);

  const onNotesError = useCallback((error: unknown) => {
    console.log("ERROR_IN_GETTING_NOTES", error);
  }, []);

  const { isPending: isLoadingNotes, onSubmit: loadNotes } = useAbortableCall(
    fetchNotes,
    onNotesLoaded,
    onNotesError,
  );

  const fetchSections = useCallback(
    async (noteId: number | null, { signal }: { signal: AbortSignal }) => {
      if (!noteId) return [];
      const res = await getSections(
        noteId,
        { title: "", pageNumber: 1, pageSize: 100 },
        { signal },
      );
      return res.data?.list ?? [];
    },
    [],
  );

  const onSectionsLoaded = useCallback((list: INoteSection[]) => {
    setSections(list);
    const preferred = preferredSectionIdRef.current;
    preferredSectionIdRef.current = undefined;
    setSelectedSectionId((prev) => {
      const candidate = preferred === undefined ? prev : preferred;
      if (candidate && list.some((section) => section.id === candidate)) {
        return candidate;
      }
      return list[0]?.id ?? null;
    });
  }, []);

  const onSectionsError = useCallback((error: unknown) => {
    console.log("ERROR_IN_GETTING_SECTIONS", error);
  }, []);

  const { isPending: isLoadingSections, onSubmit: loadSections } =
    useAbortableCall(fetchSections, onSectionsLoaded, onSectionsError);

  const fetchPages = useCallback(
    async (
      values: { noteId: number | null; sectionId: number | null },
      { signal }: { signal: AbortSignal },
    ) => {
      const { noteId, sectionId } = values;
      if (!noteId || !sectionId) return [];
      const res = await getPages(
        noteId,
        sectionId,
        { title: "", pageNumber: 1, pageSize: 100 },
        { signal },
      );
      return res.data?.list ?? [];
    },
    [],
  );

  const onPagesLoaded = useCallback((list: INotePage[]) => {
    pagesRef.current = list;
    setPages(list);
    const preferred = preferredPageIdRef.current;
    preferredPageIdRef.current = undefined;
    setSelectedPageId((prev) => {
      const candidate = preferred === undefined ? prev : preferred;
      if (candidate && list.some((page) => page.id === candidate)) {
        return candidate;
      }
      return list[0]?.id ?? null;
    });
  }, []);

  const onPagesError = useCallback((error: unknown) => {
    console.log("ERROR_IN_GETTING_PAGES", error);
  }, []);

  const { isPending: isLoadingPages, onSubmit: loadPages } =
    useAbortableCall(fetchPages, onPagesLoaded, onPagesError);

  const fetchPageContent = useCallback(
    async (
      values: {
        noteId: number | null;
        sectionId: number | null;
        pageId: number | null;
      },
      { signal }: { signal: AbortSignal },
    ): Promise<IPageContentResult | null> => {
      const { noteId, sectionId, pageId } = values;
      if (!noteId || !sectionId || !pageId) return null;

      const page = pagesRef.current.find((item) => item.id === pageId);
      if (!page) return null;

      const listRes = await getPageContents(
        noteId,
        sectionId,
        pageId,
        { title: "", pageNumber: 1, pageSize: 100 },
        { signal },
      );
      const firstContent = listRes.data?.list?.[0] ?? null;
      let html = "";

      if (firstContent) {
        const detailRes = await getPageContent(
          noteId,
          sectionId,
          pageId,
          firstContent.id,
          { signal },
        );
        html = detailRes.data?.content ?? "";
      }

      return {
        contentId: firstContent?.id ?? null,
        pageTitle: page.title,
        html,
      };
    },
    [],
  );

  const onPageContentLoaded = useCallback(
    (result: IPageContentResult | null) => {
      if (!result) {
        setContentId(null);
        setPageTitle("");
        setSavedPageTitle("");
        setContentHtml("");
        setSavedContentHtml("");
        return;
      }

      setContentId(result.contentId);
      setPageTitle(result.pageTitle);
      setSavedPageTitle(result.pageTitle);
      setContentHtml(result.html);
      setSavedContentHtml(result.html);
    },
    [],
  );

  const onPageContentError = useCallback((error: unknown) => {
    console.log("ERROR_IN_GETTING_PAGE_CONTENT", error);
  }, []);

  const { isPending: isLoadingContent, onSubmit: loadPageContent } =
    useAbortableCall(
      fetchPageContent,
      onPageContentLoaded,
      onPageContentError,
    );

  // ─── Effects ─────────────────────────────────────────────
  useEffect(() => {
    loadNotes(debouncedNoteSearch.trim());
  }, [debouncedNoteSearch, loadNotes]);

  useEffect(() => {
    loadSections(selectedNoteId);
  }, [selectedNoteId, loadSections]);

  useEffect(() => {
    loadPages({ noteId: selectedNoteId, sectionId: selectedSectionId });
  }, [selectedNoteId, selectedSectionId, loadPages]);

  useEffect(() => {
    loadPageContent({
      noteId: selectedNoteId,
      sectionId: selectedSectionId,
      pageId: selectedPageId,
    });
  }, [selectedNoteId, selectedSectionId, selectedPageId, loadPageContent]);

  // ─── Note handlers ───────────────────────────────────────
  const handleAddNote = async (title: string) => {
    try {
      await createNote(title);
      const res = await getNotes({ title, pageNumber: 1, pageSize: 100 });
      const created = findNewestByTitle(res.data?.list ?? [], title);

      toast.success("یادداشت جدید ایجاد شد");
      if (noteSearch) setNoteSearch("");
      preferredNoteIdRef.current = created?.id ?? null;
      loadNotes("");
      return true;
    } catch (error) {
      console.log("ERROR_IN_CREATING_NOTE", error);
      return false;
    }
  };

  const handleRenameNote = async (id: number, title: string) => {
    try {
      await updateNote(id, title);
      toast.success("عنوان یادداشت ویرایش شد");
      preferredNoteIdRef.current = selectedNoteId;
      loadNotes(debouncedNoteSearch.trim());
      return true;
    } catch (error) {
      console.log("ERROR_IN_UPDATING_NOTE", error);
      return false;
    }
  };

  const handleDeleteNote = async (id: number) => {
    try {
      await confirm({ description: "آیا از حذف این یادداشت مطمئن هستید؟" });
    } catch {
      return;
    }

    try {
      await deleteNote(id);
      toast.success("یادداشت حذف شد");
      preferredNoteIdRef.current = selectedNoteId === id ? null : selectedNoteId;
      loadNotes(debouncedNoteSearch.trim());
    } catch (error) {
      console.log("ERROR_IN_DELETING_NOTE", error);
    }
  };

  // ─── Section handlers ────────────────────────────────────
  const handleAddSection = async (title: string) => {
    if (!selectedNoteId) return false;
    const noteId = selectedNoteId;

    try {
      await createSection({ noteId, title });
      const res = await getSections(noteId, {
        title: "",
        pageNumber: 1,
        pageSize: 100,
      });
      const list = res.data?.list ?? [];
      setSections(list);
      const created = findNewestByTitle(list, title);
      setSelectedSectionId(created?.id ?? null);
      toast.success("بخش جدید ایجاد شد");
      return true;
    } catch (error) {
      console.log("ERROR_IN_CREATING_SECTION", error);
      return false;
    }
  };

  const handleRenameSection = async (id: number, title: string) => {
    if (!selectedNoteId) return false;

    try {
      await updateSection({ noteId: selectedNoteId, sectionId: id, title });
      setSections((prev) =>
        prev.map((section) =>
          section.id === id ? { ...section, title } : section,
        ),
      );
      toast.success("عنوان بخش ویرایش شد");
      return true;
    } catch (error) {
      console.log("ERROR_IN_UPDATING_SECTION", error);
      return false;
    }
  };

  const handleDeleteSection = async (id: number) => {
    if (!selectedNoteId) return;
    const noteId = selectedNoteId;

    try {
      await confirm({ description: "آیا از حذف این بخش مطمئن هستید؟" });
    } catch {
      return;
    }

    try {
      await deleteSection(noteId, id);
      preferredSectionIdRef.current = selectedSectionId === id ? null : selectedSectionId;
      loadSections(noteId);
      toast.success("بخش حذف شد");
    } catch (error) {
      console.log("ERROR_IN_DELETING_SECTION", error);
    }
  };

  // ─── Page handlers ───────────────────────────────────────
  const handleAddPage = async (title: string) => {
    if (!selectedNoteId || !selectedSectionId) return false;
    const noteId = selectedNoteId;
    const sectionId = selectedSectionId;

    try {
      await createPage({ noteId, sectionId, title });
      const res = await getPages(noteId, sectionId, {
        title: "",
        pageNumber: 1,
        pageSize: 100,
      });
      const list = res.data?.list ?? [];
      pagesRef.current = list;
      setPages(list);
      const created = findNewestByTitle(list, title);
      setSelectedPageId(created?.id ?? null);
      toast.success("صفحه جدید ایجاد شد");
      return true;
    } catch (error) {
      console.log("ERROR_IN_CREATING_PAGE", error);
      return false;
    }
  };

  const handleRenamePage = async (id: number, title: string) => {
    if (!selectedNoteId || !selectedSectionId) return false;

    try {
      await updatePage({
        noteId: selectedNoteId,
        sectionId: selectedSectionId,
        pageId: id,
        title,
      });

      const updated = pagesRef.current.map((page) =>
        page.id === id ? { ...page, title } : page,
      );
      pagesRef.current = updated;
      setPages(updated);

      if (id === selectedPageId) {
        setPageTitle(title);
        setSavedPageTitle(title);
      }

      toast.success("عنوان صفحه ویرایش شد");
      return true;
    } catch (error) {
      console.log("ERROR_IN_UPDATING_PAGE", error);
      return false;
    }
  };

  const handleDeletePage = async (id: number) => {
    if (!selectedNoteId || !selectedSectionId) return;
    const noteId = selectedNoteId;
    const sectionId = selectedSectionId;

    try {
      await confirm({ description: "آیا از حذف این صفحه مطمئن هستید؟" });
    } catch {
      return;
    }

    try {
      await deletePage(noteId, sectionId, id);
      preferredPageIdRef.current = selectedPageId === id ? null : selectedPageId;
      loadPages({ noteId, sectionId });
      toast.success("صفحه حذف شد");
    } catch (error) {
      console.log("ERROR_IN_DELETING_PAGE", error);
    }
  };

  const isDirty =
    pageTitle.trim() !== savedPageTitle.trim() ||
    contentHtml !== savedContentHtml;

  const handleSavePage = async () => {
    if (!selectedNoteId || !selectedSectionId || !selectedPageId) return;

    const noteId = selectedNoteId;
    const sectionId = selectedSectionId;
    const pageId = selectedPageId;
    const trimmedTitle = pageTitle.trim();

    if (!trimmedTitle) {
      toast.error("عنوان صفحه نمی‌تواند خالی باشد");
      return;
    }

    setIsSavingContent(true);

    try {
      const currentPage = pagesRef.current.find((page) => page.id === pageId);

      if (currentPage && trimmedTitle !== currentPage.title) {
        await updatePage({
          noteId,
          sectionId,
          pageId,
          title: trimmedTitle,
        });

        const updated = pagesRef.current.map((page) =>
          page.id === pageId ? { ...page, title: trimmedTitle } : page,
        );
        pagesRef.current = updated;
        setPages(updated);
      }

      if (contentId) {
        await updatePageContent({
          noteId,
          sectionId,
          pageId,
          contentId,
          title: trimmedTitle,
          content: contentHtml,
        });
      } else {
        await createPageContent({
          noteId,
          sectionId,
          pageId,
          title: trimmedTitle,
          content: contentHtml,
        });

        const listRes = await getPageContents(noteId, sectionId, pageId, {
          title: "",
          pageNumber: 1,
          pageSize: 100,
        });
        const firstContent = listRes.data?.list?.[0] ?? null;
        if (firstContent) setContentId(firstContent.id);
      }

      setPageTitle(trimmedTitle);
      setSavedPageTitle(trimmedTitle);
      setSavedContentHtml(contentHtml);
      toast.success("صفحه ذخیره شد");
    } catch (error) {
      console.log("ERROR_IN_SAVING_PAGE", error);
    } finally {
      setIsSavingContent(false);
    }
  };

  const selectedNote = notes.find((note) => note.id === selectedNoteId);
  const selectedSection = sections.find(
    (section) => section.id === selectedSectionId,
  );
  const selectedPage = pages.find((page) => page.id === selectedPageId);

  return (
    <div className="flex h-full w-full flex-col gap-3 p-3">
      {/* page header */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2">
          <span className="flex size-9 items-center justify-center rounded-xl bg-primary/10 text-primary-dark">
            <ICONS.Description className="size-5" />
          </span>
          <div>
            <h1 className="text-base font-bold text-slate-800">
              مدیریت یادداشت
            </h1>
            <p className="text-[11px] text-slate-400">
              یادداشت‌ها، بخش‌ها و صفحات خود را مثل یک دفترچه مدیریت کنید.
            </p>
          </div>
        </div>

        <div className="relative w-64">
          <ICONS.Search className="pointer-events-none absolute right-2.5 top-1/2 size-4 -translate-y-1/2 text-slate-400" />
          <input
            value={noteSearch}
            onChange={(event) => setNoteSearch(event.target.value)}
            placeholder="جستجوی یادداشت..."
            className="h-9 w-full rounded-xl border border-slate-200 bg-white pr-9 pl-3 text-xs text-slate-700 outline-none transition-colors placeholder:text-slate-400 focus:border-primary"
          />
        </div>
      </div>

      {/* columns */}
      <div className="flex min-h-0 flex-1 gap-3 overflow-x-auto pb-1">
        <ListColumn<INote>
          title="یادداشت‌ها"
          icon={<ICONS.Description />}
          items={notes}
          selectedId={selectedNoteId}
          isLoading={isLoadingNotes}
          emptyText={
            noteSearch.trim()
              ? "یادداشتی با این عنوان پیدا نشد."
              : "هنوز یادداشتی ثبت نشده است. اولین یادداشت را بسازید."
          }
          addLabel="یادداشت جدید"
          addPlaceholder="عنوان یادداشت جدید..."
          meta={(note) =>
            note.updateDate ? ToShamsiDate(note.updateDate, "date-time") : ""
          }
          onSelect={setSelectedNoteId}
          onAdd={handleAddNote}
          onRename={handleRenameNote}
          onDelete={handleDeleteNote}
          className="w-60"
        />

        <ListColumn<INoteSection>
          title="بخش‌ها"
          icon={<ICONS.Section />}
          items={sections}
          selectedId={selectedSectionId}
          isLoading={isLoadingSections}
          disabled={!selectedNoteId}
          emptyText={
            !selectedNoteId
              ? "ابتدا یک یادداشت انتخاب کنید."
              : "این یادداشت هنوز بخشی ندارد. یک بخش جدید بسازید."
          }
          addLabel="بخش جدید"
          addPlaceholder="عنوان بخش جدید..."
          onSelect={setSelectedSectionId}
          onAdd={handleAddSection}
          onRename={handleRenameSection}
          onDelete={handleDeleteSection}
          className="w-52"
        />

        <ListColumn<INotePage>
          title="صفحات"
          icon={<ICONS.File />}
          items={pages}
          selectedId={selectedPageId}
          isLoading={isLoadingPages}
          disabled={!selectedSectionId}
          emptyText={
            !selectedSectionId
              ? "ابتدا یک بخش انتخاب کنید."
              : "این بخش هنوز صفحه‌ای ندارد. یک صفحه جدید بسازید."
          }
          addLabel="صفحه جدید"
          addPlaceholder="عنوان صفحه جدید..."
          onSelect={setSelectedPageId}
          onAdd={handleAddPage}
          onRename={handleRenamePage}
          onDelete={handleDeletePage}
          className="w-56"
        />

        {selectedPage ? (
          <PageEditor
            noteTitle={selectedNote?.title}
            sectionTitle={selectedSection?.title}
            pageTitle={pageTitle}
            onPageTitleChange={setPageTitle}
            content={contentHtml}
            onContentChange={setContentHtml}
            isLoading={isLoadingContent}
            isSaving={isSavingContent}
            isDirty={isDirty}
            onSave={handleSavePage}
          />
        ) : (
          <section className="flex h-full min-w-[420px] flex-1 flex-col items-center justify-center gap-3 rounded-xl border border-dashed border-slate-300 bg-white/70 p-8 text-center">
            <span className="flex size-14 items-center justify-center rounded-2xl bg-primary/10 text-primary-dark">
              <ICONS.Description className="size-7" />
            </span>
            <p className="text-sm font-bold text-slate-600">
              {selectedSectionId
                ? "برای شروع یک صفحه انتخاب یا ایجاد کنید"
                : selectedNoteId
                  ? "یک بخش انتخاب یا ایجاد کنید"
                  : "یک یادداشت انتخاب یا ایجاد کنید"}
            </p>
            <p className="max-w-sm text-xs leading-6 text-slate-400">
              هر یادداشت می‌تواند چند بخش داشته باشد و هر بخش شامل چند صفحه
              با عنوان و متن است.
            </p>
          </section>
        )}
      </div>
    </div>
  );
};

export default NoteManagementPage;
