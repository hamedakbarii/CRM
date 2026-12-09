import { useEffect, useState } from "react";

import { getTasks } from "@/shared/modules/tasks/services";
import { getTaskBoardSelectList } from "@/shared/services";
import { useAbortableCall } from "@/shared/hooks/useAbortableCall";
import {
  TaskStatus,
  TaskStatusColor,
  TaskStatusLabel,
} from "@/shared/constants/enums/taskStatus";
import { toPersianDigits } from "@/shared/lib/helper/dateTimeHelper";
import { TooltipUI } from "@/shared/ui/tooltipUI";
import { ButtonUI } from "@/shared/ui/buttonUI";
import { ICONS } from "@/shared/constants/icons";

type TaskBoardRow = {
  id: number;
  name: string;
  counts: Record<TaskStatus, number>;
  total: number;
};

/** ترتیب نمایش وضعیت‌ها (از بازترین تا بسته‌ترین) */
const STATUS_CHART_ORDER: TaskStatus[] = [
  TaskStatus.Pending,
  TaskStatus.InProgress,
  TaskStatus.Incomplete,
  TaskStatus.NeedsToBeRevisedAgain,
  TaskStatus.WaitForUpdate,
  TaskStatus.Completed,
  TaskStatus.Deleted,
];

const PAGE_SIZE = 100;
const MAX_PAGES = 30;

const emptyCounts = (): Record<TaskStatus, number> => ({
  [TaskStatus.Pending]: 0,
  [TaskStatus.InProgress]: 0,
  [TaskStatus.Incomplete]: 0,
  [TaskStatus.NeedsToBeRevisedAgain]: 0,
  [TaskStatus.Completed]: 0,
  [TaskStatus.Deleted]: 0,
  [TaskStatus.WaitForUpdate]: 0,
});

/** رنگ‌ها در فایل ثابت‌ها با فاصله ذخیره شده‌اند؛ برای استایل inline پاک می‌شوند */
const statusColor = (status: TaskStatus) =>
  (TaskStatusColor[status] ?? "#9ca3af").trim();

/** باز = همه وضعیت‌ها به‌جز انجام‌شده و حذف‌شده */
const isOpen = (status: TaskStatus) =>
  status !== TaskStatus.Completed && status !== TaskStatus.Deleted;

const sumStatuses = (
  counts: Record<TaskStatus, number>,
  filter: (status: TaskStatus) => boolean,
) =>
  STATUS_CHART_ORDER.reduce(
    (sum, status) => (filter(status) ? sum + (counts[status] ?? 0) : sum),
    0,
  );

const loadRows = async ({ signal }: { signal: AbortSignal }) => {
  const boardsRes = await getTaskBoardSelectList(
    { PageNumber: 1, PageSize: 100 },
    { signal },
  );

  const boards = boardsRes?.data?.list ?? [];
  const rowsMap = new Map<number, TaskBoardRow>();

  boards.forEach((board) => {
    rowsMap.set(board.id, {
      id: board.id,
      name: board.name,
      counts: emptyCounts(),
      total: 0,
    });
  });

  let page = 1;
  let fetched = 0;
  let totalCount = Number.POSITIVE_INFINITY;

  while (fetched < totalCount && page <= MAX_PAGES) {
    const tasksRes = await getTasks(
      { PageNumber: page, PageSize: PAGE_SIZE },
      { signal },
    );

    const list = tasksRes?.data?.list ?? [];
    totalCount = tasksRes?.data?.pagination?.totalCount ?? list.length;

    list.forEach((task) => {
      let row = rowsMap.get(task.taskBoardId);

      if (!row) {
        row = {
          id: task.taskBoardId,
          name: task.taskBoardName || "بدون محصول",
          counts: emptyCounts(),
          total: 0,
        };
        rowsMap.set(task.taskBoardId, row);
      }

      row.counts[task.taskStatus] = (row.counts[task.taskStatus] ?? 0) + 1;
      row.total += 1;
    });

    fetched += list.length;

    if (list.length < PAGE_SIZE) break;
    page += 1;
  }

  return Array.from(rowsMap.values());
};

export const TasksByProduct = () => {
  const [rows, setRows] = useState<TaskBoardRow[] | null>(null);
  const [isError, setIsError] = useState(false);

  const { isPending, onSubmit } = useAbortableCall<TaskBoardRow[]>(
    loadRows,
    (result) => {
      setRows(result);
      setIsError(false);
    },
    (error) => {
      console.log("ERROR_IN_GETTING_TASKS_BY_PRODUCT", error);
      setIsError(true);
    },
  );

  useEffect(() => {
    onSubmit();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const hasRows = (rows?.length ?? 0) > 0;

  const renderLoading = () => (
    <div className="space-y-1.5">
      {Array.from({ length: 4 }).map((_, index) => (
        <div key={index} className="h-6 animate-pulse rounded bg-gray-100" />
      ))}
    </div>
  );

  return (
    <div className="rounded-md mt-5 border border-gray-200 bg-white">
      <div className="flex items-center justify-between gap-2 border-b border-gray-200 px-3 py-2">
        <h2 className="text-sm font-bold text-gray-700">
          تحلیل تسک‌ها بر اساس محصول
        </h2>

        <TooltipUI title="بازنشانی" placement="bottom">
          <ButtonUI
            disabled={isPending}
            onClick={() => onSubmit()}
            className="!min-w-fit !p-1.5 !bg-transparent disabled:!bg-gray-300/50 opacity-60 hover:opacity-100 !border !border-gray-300 !shadow-sm"
          >
            <ICONS.Refresh
              className={
                isPending ? "size-4 animate-spin" : "size-4 text-sky-600"
              }
            />
          </ButtonUI>
        </TooltipUI>
      </div>

      {isPending && !rows ? (
        <div className="p-3">{renderLoading()}</div>
      ) : !hasRows ? (
        <p className="py-6 text-center text-xs text-gray-400">
          {isError
            ? "خطا در دریافت اطلاعات تسک‌ها"
            : "موردی برای نمایش وجود ندارد"}
        </p>
      ) : (
        <div className="space-y-3 p-3">
          <section className="space-y-1.5">
            <div className="flex items-center justify-between gap-2">
              <h3 className="text-xs font-semibold text-gray-600">
                تعداد تسک‌های باز و بسته
              </h3>

              <div className="flex items-center gap-3 text-[10px] text-gray-500">
                <span className="flex items-center gap-1">
                  <span className="size-2 rounded-full bg-amber-400" />
                  باز
                </span>
                <span className="flex items-center gap-1">
                  <span className="size-2 rounded-full bg-emerald-400" />
                  بسته
                </span>
              </div>
            </div>

            <div className="grid gap-1 sm:grid-cols-2">
              {rows?.map((row) => {
                const open = sumStatuses(row.counts, isOpen);
                const closed = row.counts[TaskStatus.Completed] ?? 0;

                return (
                  <div
                    key={row.id}
                    className="flex items-center justify-between gap-2 rounded border border-gray-100 bg-gray-50/60 px-2 py-1"
                  >
                    <span
                      className="min-w-0 truncate text-xs text-gray-700"
                      title={row.name}
                    >
                      {row.name}
                    </span>

                    <div className="flex shrink-0 items-center gap-1">
                      <span className="rounded bg-amber-50 px-1.5 py-0.5 text-[10px] font-medium text-amber-700">
                        باز {toPersianDigits(open)}
                      </span>
                      <span className="rounded bg-emerald-50 px-1.5 py-0.5 text-[10px] font-medium text-emerald-700">
                        بسته {toPersianDigits(closed)}
                      </span>
                    </div>
                  </div>
                );
              })}
            </div>
          </section>

          <section className="space-y-1.5 border-t border-gray-100 pt-3">
            <div className="flex items-center justify-between gap-2">
              <h3 className="text-xs font-semibold text-gray-600">
                وضعیت تسک‌ها
              </h3>

              <span className="text-[10px] text-gray-400">
                مجموع{" "}
                {toPersianDigits(
                  rows?.reduce((sum, row) => sum + row.total, 0) ?? 0,
                )}{" "}
                تسک
              </span>
            </div>

            <div className="grid gap-1 sm:grid-cols-2">
              {rows?.map((row) => {
                const visibleStatuses = STATUS_CHART_ORDER.filter(
                  (status) => (row.counts[status] ?? 0) > 0,
                );

                return (
                  <div
                    key={row.id}
                    className="flex items-center justify-between gap-2 rounded border border-gray-100 px-2 py-1"
                  >
                    <span
                      className="min-w-0 truncate text-xs text-gray-700"
                      title={row.name}
                    >
                      {row.name}
                    </span>

                    {visibleStatuses.length ? (
                      <div className="flex shrink-0 flex-wrap items-center justify-end gap-1">
                        {visibleStatuses.map((status) => (
                          <span
                            key={status}
                            title={TaskStatusLabel[status]}
                            className="flex items-center gap-1 rounded bg-gray-50 px-1.5 py-0.5 text-[10px] text-gray-600"
                          >
                            <span
                              className="size-1.5 shrink-0 rounded-full"
                              style={{ backgroundColor: statusColor(status) }}
                            />
                            {toPersianDigits(row.counts[status] ?? 0)}
                          </span>
                        ))}
                      </div>
                    ) : (
                      <span className="shrink-0 text-[10px] text-gray-300">
                        بدون تسک
                      </span>
                    )}
                  </div>
                );
              })}
            </div>

            <div className="flex flex-wrap items-center gap-x-3 gap-y-1 border-t border-gray-100 pt-2">
              {STATUS_CHART_ORDER.map((status) => (
                <span
                  key={status}
                  className="flex items-center gap-1 text-[10px] text-gray-500"
                >
                  <span
                    className="size-2 shrink-0 rounded-full"
                    style={{ backgroundColor: statusColor(status) }}
                  />
                  {TaskStatusLabel[status]}
                </span>
              ))}
            </div>
          </section>
        </div>
      )}
    </div>
  );
};
