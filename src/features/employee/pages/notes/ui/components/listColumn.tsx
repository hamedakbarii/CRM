import { ReactNode, useRef, useState } from "react";

import { cn } from "@/shared/lib";
import { ICONS } from "@/shared/constants/icons";

export interface IInlineListItem {
  id: number;
  title: string;
}

interface IListColumnProps<T extends IInlineListItem> {
  title: string;
  icon: ReactNode;
  items: T[];
  selectedId: number | null;
  isLoading?: boolean;
  emptyText: string;
  addLabel: string;
  addPlaceholder: string;
  meta?: (item: T) => ReactNode;
  onSelect: (id: number) => void;
  onAdd: (title: string) => Promise<boolean>;
  onRename: (id: number, title: string) => Promise<boolean>;
  onDelete: (id: number) => Promise<void>;
  className?: string;
  disabled?: boolean;
}

function ListColumn<T extends IInlineListItem>({
  title,
  icon,
  items,
  selectedId,
  isLoading,
  emptyText,
  addLabel,
  addPlaceholder,
  meta,
  onSelect,
  onAdd,
  onRename,
  onDelete,
  className,
  disabled,
}: IListColumnProps<T>) {
  const [isAdding, setIsAdding] = useState(false);
  const [newTitle, setNewTitle] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [editingId, setEditingId] = useState<number | null>(null);
  const [editTitle, setEditTitle] = useState("");
  const [busyId, setBusyId] = useState<number | null>(null);
  const cancelEditRef = useRef(false);

  const handleAddSubmit = async (event: React.FormEvent) => {
    event.preventDefault();
    const value = newTitle.trim();
    if (!value || isSubmitting) return;

    setIsSubmitting(true);
    const ok = await onAdd(value);
    setIsSubmitting(false);

    if (ok) {
      setNewTitle("");
      setIsAdding(false);
    }
  };

  const startEdit = (item: T) => {
    cancelEditRef.current = false;
    setEditingId(item.id);
    setEditTitle(item.title);
  };

  const cancelEdit = () => {
    setEditingId(null);
    setEditTitle("");
  };

  const commitEdit = async (item: T) => {
    if (editingId !== item.id) return;

    const value = editTitle.trim();
    if (!value || value === item.title) {
      cancelEdit();
      return;
    }

    setBusyId(item.id);
    const ok = await onRename(item.id, value);
    setBusyId(null);

    if (ok) cancelEdit();
  };

  const handleDelete = async (event: React.MouseEvent, item: T) => {
    event.stopPropagation();
    if (busyId === item.id) return;

    setBusyId(item.id);
    await onDelete(item.id);
    setBusyId(null);
  };

  return (
    <section
      className={cn(
        "flex h-full min-h-0 w-64 shrink-0 flex-col overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm",
        className,
      )}
    >
      {/* header */}
      <div className="flex items-center justify-between gap-2 border-b border-slate-100 bg-slate-50/80 px-3 py-2.5">
        <div className="flex min-w-0 items-center gap-2 text-primary-dark">
          <span className="flex size-7 shrink-0 items-center justify-center rounded-lg bg-primary/10 [&>svg]:size-4">
            {icon}
          </span>
          <h2 className="truncate text-sm font-bold">{title}</h2>
        </div>

        <button
          type="button"
          title={addLabel}
          disabled={isSubmitting || disabled}
          onClick={() => setIsAdding((prev) => !prev)}
          className={cn(
            "flex size-7 shrink-0 cursor-pointer items-center justify-center rounded-lg border border-slate-200 bg-white text-primary-dark transition-colors hover:bg-primary hover:text-white disabled:cursor-not-allowed disabled:opacity-40 disabled:hover:bg-white disabled:hover:text-primary-dark",
            isAdding && "bg-primary text-white",
          )}
        >
          {isAdding ? (
            <ICONS.Close className="size-4" />
          ) : (
            <ICONS.Plus className="size-4" />
          )}
        </button>
      </div>

      {/* add form */}
      {isAdding && !disabled && (
        <form
          onSubmit={handleAddSubmit}
          className="space-y-2 border-b border-slate-100 bg-primary/5 p-2.5"
        >
          <input
            autoFocus
            value={newTitle}
            onChange={(event) => setNewTitle(event.target.value)}
            placeholder={addPlaceholder}
            className="h-8 w-full rounded-lg border border-slate-200 bg-white px-2 text-xs text-slate-700 outline-none transition-colors focus:border-primary"
          />
          <div className="flex items-center justify-end gap-1.5">
            <button
              type="button"
              onClick={() => {
                setIsAdding(false);
                setNewTitle("");
              }}
              className="cursor-pointer rounded-lg px-2.5 py-1 text-[11px] text-slate-500 transition-colors hover:bg-slate-100"
            >
              لغو
            </button>
            <button
              type="submit"
              disabled={isSubmitting || !newTitle.trim()}
              className="flex cursor-pointer items-center gap-1 rounded-lg bg-primary px-2.5 py-1 text-[11px] font-semibold text-white transition-colors hover:bg-primary-dark disabled:cursor-not-allowed disabled:opacity-50"
            >
              {isSubmitting && (
                <ICONS.Loader className="size-3 animate-spin" />
              )}
              افزودن
            </button>
          </div>
        </form>
      )}

      {/* list */}
      <div className="flex-1 space-y-1 overflow-y-auto p-2">
        {isLoading ? (
          <div className="flex items-center justify-center gap-2 py-6 text-xs text-slate-400">
            <ICONS.Loader className="size-4 animate-spin" />
            در حال بارگذاری...
          </div>
        ) : items.length === 0 ? (
          <div className="px-2 py-6 text-center text-xs leading-6 text-slate-400">
            {emptyText}
          </div>
        ) : (
          items.map((item) => {
            const isSelected = item.id === selectedId;
            const isEditing = editingId === item.id;
            const isBusy = busyId === item.id;

            return (
              <div
                key={item.id}
                role="button"
                tabIndex={0}
                onClick={() => !isEditing && onSelect(item.id)}
                onKeyDown={(event) => {
                  if (event.key === "Enter" && !isEditing) onSelect(item.id);
                }}
                className={cn(
                  "group relative flex w-full cursor-pointer flex-col gap-0.5 rounded-lg border border-transparent px-2.5 py-2 text-right transition-colors",
                  isSelected
                    ? "border-primary/30 bg-primary/10"
                    : "hover:bg-slate-50",
                )}
              >
                {isEditing ? (
                  <div
                    className="flex items-center gap-1"
                    onClick={(event) => event.stopPropagation()}
                  >
                    <input
                      autoFocus
                      value={editTitle}
                      onChange={(event) => setEditTitle(event.target.value)}
                      onKeyDown={(event) => {
                        if (event.key === "Enter") {
                          event.preventDefault();
                          event.currentTarget.blur();
                        }
                        if (event.key === "Escape") {
                          event.preventDefault();
                          cancelEditRef.current = true;
                          cancelEdit();
                        }
                      }}
                      onBlur={() => {
                        if (cancelEditRef.current) {
                          cancelEditRef.current = false;
                          return;
                        }
                        commitEdit(item);
                      }}
                      className="h-7 min-w-0 flex-1 rounded-md border border-primary bg-white px-2 text-xs text-slate-700 outline-none"
                    />
                    {isBusy && (
                      <ICONS.Loader className="size-3.5 shrink-0 animate-spin text-primary" />
                    )}
                  </div>
                ) : (
                  <>
                    <div className="flex items-center justify-between gap-1">
                      <span
                        className={cn(
                          "min-w-0 flex-1 truncate text-xs",
                          isSelected
                            ? "font-bold text-primary-dark"
                            : "font-medium text-slate-700",
                        )}
                      >
                        {item.title}
                      </span>

                      <div
                        className={cn(
                          "flex shrink-0 items-center gap-0.5 opacity-0 transition-opacity group-hover:opacity-100",
                          isSelected && "opacity-100",
                        )}
                        onClick={(event) => event.stopPropagation()}
                      >
                        {isBusy ? (
                          <ICONS.Loader className="size-3.5 animate-spin text-primary" />
                        ) : (
                          <>
                            <button
                              type="button"
                              title="ویرایش عنوان"
                              onClick={() => startEdit(item)}
                              className="flex size-6 cursor-pointer items-center justify-center rounded-md text-slate-400 transition-colors hover:bg-amber-50 hover:text-amber-600"
                            >
                              <ICONS.Edit className="size-3.5" />
                            </button>
                            <button
                              type="button"
                              title="حذف"
                              onClick={(event) => handleDelete(event, item)}
                              className="flex size-6 cursor-pointer items-center justify-center rounded-md text-slate-400 transition-colors hover:bg-rose-50 hover:text-rose-600"
                            >
                              <ICONS.Remove className="size-3.5" />
                            </button>
                          </>
                        )}
                      </div>
                    </div>

                    {meta && (
                      <span className="truncate text-[10px] text-slate-400">
                        {meta(item)}
                      </span>
                    )}
                  </>
                )}
              </div>
            );
          })
        )}
      </div>
    </section>
  );
}

export default ListColumn;
