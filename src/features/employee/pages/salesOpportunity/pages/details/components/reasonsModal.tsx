/* eslint-disable react-hooks/set-state-in-effect */
import { DialogUI } from "@/shared/ui/dialogUI";
import { useEffect, useMemo, useState } from "react";
import { ReasonOfUnsuccessfulSales } from "../../../services";
import { ButtonUI } from "@/shared/ui/buttonUI";
import { Checkbox } from "@mui/material";
import { cn } from "@/shared/lib";
import { ICONS } from "@/shared/constants/icons";
import toast from "react-hot-toast";
import { toPersianDigits } from "@/shared/lib/helper/dateTimeHelper";
import { TextFieldUI } from "@/shared/ui/textFieldUI";

interface ISubReason {
  id: number;
  title: string;
  createDate: string;
}

interface IReasonGroup {
  id: number;
  title: string;
  subTitles: ISubReason[];
  createDate: string;
}

interface IReasonsModalProps {
  opportunityId: number;
  onClose: () => void;
  onSuccess: (selectedIds: number[]) => void;
  data?: ISubReason[];
}

export default function ReasonsModal({
  onClose,
  onSuccess,
  data = [],
}: IReasonsModalProps) {
  const [reasons, setReasons] = useState<IReasonGroup[]>([]);
  const [selectedIds, setSelectedIds] = useState<number[]>(
    data.map((reason) => reason.id),
  );
  const [openGroups, setOpenGroups] = useState<number[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [isPending, setIsPending] = useState(false);
  const [searchTerm, setSearchTerm] = useState("");

  const fetchReasons = async () => {
    setIsLoading(true);
    try {
      const response = await ReasonOfUnsuccessfulSales();
      const loadedReasons = response?.data ?? [];
      setReasons(loadedReasons);
      setSelectedIds(data.map((reason) => reason.id));
      setOpenGroups(
        loadedReasons
          .filter((group) =>
            group.subTitles.some((reason) =>
              data.some((selected) => selected.id === reason.id),
            ),
          )
          .map((group) => group.id),
      );
    } catch (err) {
      console.error("ERROR_FETCHING_REASONS", err);
      toast.error("خطا در دریافت دلایل");
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchReasons();
  }, []);

  const toggleGroup = (groupId: number) => {
    setOpenGroups((prev) =>
      prev.includes(groupId)
        ? prev.filter((id) => id !== groupId)
        : [...prev, groupId],
    );
  };

  const toggleReason = (reasonId: number) => {
    setSelectedIds((prev) =>
      prev.includes(reasonId)
        ? prev.filter((id) => id !== reasonId)
        : [...prev, reasonId],
    );
  };

  const selectedCount = selectedIds.length;

  const selectedTitles = useMemo(() => {
    const all: ISubReason[] = reasons.flatMap((g) => g.subTitles);
    return all.filter((s) => selectedIds.includes(s.id));
  }, [reasons, selectedIds]);

  const filteredReasons = useMemo(() => {
    const q = searchTerm.trim().toLowerCase();
    if (!q) return reasons;

    return reasons
      .map((group) => {
        const groupMatches = group.title.toLowerCase().includes(q);
        const matchedSubs = group.subTitles.filter((s) =>
          s.title.toLowerCase().includes(q),
        );

        if (groupMatches) return group;

        if (matchedSubs.length > 0) {
          return { ...group, subTitles: matchedSubs };
        }

        return null;
      })
      .filter(Boolean) as IReasonGroup[];
  }, [reasons, searchTerm]);

  const isSearching = searchTerm.trim().length > 0;

  const handleSubmit = async () => {
    if (selectedIds.length === 0) {
      toast.error("لطفاً حداقل یک دلیل انتخاب کنید");
      return;
    }

    setIsPending(true);
    try {
      toast.success("دلایل با موفقیت ثبت شد");
      onSuccess(selectedIds);
    } catch (err) {
      console.error("ERROR_ADDING_REASONS", err);
      toast.error("خطا در ثبت دلایل");
    } finally {
      setIsPending(false);
    }
  };

  const hasResults = filteredReasons.length > 0;

  return (
    <DialogUI open onClose={onClose} title="دلایل ناموفق بودن فرصت">
      <div className="flex flex-col gap-4 w-full max-w-3xl">
        {/* Search */}
        <div className="relative">
          <TextFieldUI
            value={searchTerm}
            onChange={(val) => setSearchTerm(val)}
            fullWidth
            label="جستجوی دلیل..."
            placeholder="مثلاً: قیمت، رقیب، بودجه..."
          />
          {searchTerm && (
            <button
              type="button"
              onClick={() => setSearchTerm("")}
              className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-red-500 text-lg leading-none"
              aria-label="پاک کردن جستجو"
            >
              ×
            </button>
          )}
        </div>

        {/* Reasons list */}
        <div className="h-[55vh] min-h-[320px] max-h-[55vh] overflow-y-auto rounded-xl border border-slate-200 divide-y divide-slate-100">
          {isLoading ? (
            <div className="flex items-center justify-center h-full">
              <div className="h-8 w-8 rounded-full border-4 border-slate-200 border-t-slate-700 animate-spin" />
            </div>
          ) : !hasResults ? (
            <div className="flex items-center justify-center h-full text-sm text-slate-500">
              {isSearching ? "نتیجه‌ای یافت نشد" : "دلیلی یافت نشد"}
            </div>
          ) : (
            filteredReasons.map((group) => {
              const isOpen = isSearching || openGroups.includes(group.id);
              const groupSelectedCount = group.subTitles.filter((s) =>
                selectedIds.includes(s.id),
              ).length;

              return (
                <div key={group.id} className="bg-white">
                  {/* Group header */}
                  <button
                    type="button"
                    onClick={() => !isSearching && toggleGroup(group.id)}
                    disabled={isSearching}
                    className={cn(
                      "flex w-full items-center justify-between gap-2 px-4 py-3 text-right transition-colors",
                      isOpen ? "bg-slate-50" : "hover:bg-slate-50/70",
                      isSearching && "cursor-default",
                    )}
                  >
                    <div className="flex items-center gap-2 min-w-0">
                      {!isSearching && (
                        <ICONS.ChevronDown
                          className={cn(
                            "size-4 text-slate-400 transition-transform",
                            isOpen && "rotate-180",
                          )}
                        />
                      )}
                      <span className="truncate text-sm font-semibold text-slate-800">
                        {group.title}
                      </span>
                      {groupSelectedCount > 0 && (
                        <span className="inline-flex items-center rounded-full bg-emerald-50 px-2 py-0.5 text-xs font-semibold text-emerald-700 ring-1 ring-inset ring-emerald-200">
                          {toPersianDigits(groupSelectedCount)}
                        </span>
                      )}
                    </div>
                    <span className="text-xs text-slate-400">
                      {toPersianDigits(group.subTitles.length)} مورد
                    </span>
                  </button>

                  {/* Group items */}
                  {isOpen && (
                    <div className="grid grid-cols-1 gap-1 px-2 py-2 sm:grid-cols-2">
                      {group.subTitles.map((sub) => {
                        const checked = selectedIds.includes(sub.id);
                        return (
                          <label
                            key={sub.id}
                            className={cn(
                              "flex items-start gap-2 rounded-lg px-3 py-2 cursor-pointer transition-colors",
                              checked
                                ? "bg-emerald-50/70 ring-1 ring-inset ring-emerald-200"
                                : "hover:bg-slate-50",
                            )}
                          >
                            <Checkbox
                              size="small"
                              checked={checked}
                              onChange={() => toggleReason(sub.id)}
                              className="!p-0 !mt-0.5"
                            />
                            <span
                              className={cn(
                                "text-xs leading-5",
                                checked
                                  ? "text-emerald-800 font-medium"
                                  : "text-slate-700",
                              )}
                            >
                              {sub.title}
                            </span>
                          </label>
                        );
                      })}
                    </div>
                  )}
                </div>
              );
            })
          )}
        </div>

        {/* Selected count */}
        {selectedCount > 0 && (
          <div className="flex flex-wrap items-center gap-2">
            <span className="text-xs font-medium text-slate-500">
              انتخاب‌شده ({toPersianDigits(selectedCount)}):
            </span>
            {selectedTitles.slice(0, 3).map((s) => (
              <span
                key={s.id}
                className="inline-flex items-center gap-1 rounded-full bg-slate-100 px-2.5 py-1 text-xs font-medium text-slate-700"
              >
                {s.title}
                <button
                  type="button"
                  onClick={() => toggleReason(s.id)}
                  className="text-slate-400 hover:text-red-500"
                >
                  ×
                </button>
              </span>
            ))}
            {selectedCount > 3 && (
              <span className="text-xs text-slate-500">
                + {toPersianDigits(selectedCount - 3)} مورد دیگر
              </span>
            )}
          </div>
        )}

        {/* Footer */}
        <div className="flex gap-2 justify-center items-center">
          <ButtonUI
            onClick={handleSubmit}
            className="bg-slate-900! hover:bg-slate-800!"
            disabled={isPending || selectedCount === 0}
          >
            {isPending ? "در حال ثبت..." : "ثبت"}
          </ButtonUI>
          <ButtonUI
            onClick={onClose}
            className="bg-red-500! hover:bg-red-600!"
            disabled={isPending}
          >
            لغو
          </ButtonUI>
        </div>
      </div>
    </DialogUI>
  );
}
