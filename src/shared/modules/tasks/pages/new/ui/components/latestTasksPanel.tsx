import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";

import { useAbortableCall } from "@/shared/hooks/useAbortableCall";
import { getTasks } from "@/shared/modules/tasks/services";
import type { IGetTasksResponse } from "@/shared/modules/tasks/services/models/getTasks";
import { useTabCtx } from "@/app/providers/tabProvider/hooks";
import { OrderBy } from "@/shared/constants/enums/orderBy";
import { OrderTypes } from "@/shared/constants/enums/orderTypes";
import {
  TaskTypesIcons,
  TaskTypesLabel,
} from "@/shared/constants/enums/taskType";
import {
  AdminRoutes,
  AdminRoutesLabel,
} from "@/app/routes/privateRoutes/admin/types";
import { ICONS } from "@/shared/constants/icons";
import {
  ToShamsiDate,
} from "@/shared/lib/helper/dateTimeHelper";

interface LatestTasksPanelProps {
  employeeId?: number | string;
}

const LatestTasksPanel = ({ employeeId }: LatestTasksPanelProps) => {
  const navigate = useNavigate();
  const {
    states: { tabItems },
    handlers: { onNavigate },
  } = useTabCtx();

  const [tasks, setTasks] = useState<IGetTasksResponse["list"]>([]);
  const [hasError, setHasError] = useState(false);
  const [hasLoaded, setHasLoaded] = useState(false);

  const { isPending: isLoading, onSubmit: loadTasks } = useAbortableCall(
    async ({ signal }) => {
      const normalizedEmployeeId =
        employeeId !== undefined && employeeId !== null && employeeId !== ""
          ? Number(employeeId)
          : undefined;
      const { data } = await getTasks(
        {
          OrderBy: OrderBy.Id,
          OrderType: OrderTypes.Descending,
          PageNumber: 1,
          PageSize: 10,
          EmployeeIds:
            normalizedEmployeeId !== undefined &&
            Number.isFinite(normalizedEmployeeId)
              ? [normalizedEmployeeId]
              : undefined,
        },
        { signal },
      );

      return data?.list ?? [];
    },
    (list) => {
      setHasError(false);
      setTasks(list);
      setHasLoaded(true);
    },
    (error) => {
      setHasError(true);
      setHasLoaded(true);
      console.log("ERROR_IN_GETTING_LATEST_TASKS", error);
    },
  );

  useEffect(() => {
    loadTasks();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [employeeId]);

  const handleOpenTask = (task: IGetTasksResponse["list"][number]) => {
    const path = `${AdminRoutes.Tasks}/${task.id}`;
    const exist = tabItems.find((t) => t.path === path);

    if (!exist) {
      onNavigate({
        title: `${AdminRoutesLabel[AdminRoutes.EditTask]} ${task.title}`,
        path,
      });
    } else {
      navigate(path);
    }
  };

  const handleRetry = () => {
    setHasError(false);
    setHasLoaded(false);
    loadTasks();
  };

  const truncateText = (text: string, maxLength: number = 30) => {
    if (!text) return text;
    return text.length > maxLength
      ? `${text.substring(0, maxLength)}...`
      : text;
  };

  return (
    <div className="flex h-full min-h-0 flex-col gap-3">
      <div className="flex shrink-0 items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <span className="flex size-7 items-center justify-center rounded-lg bg-emerald-50 text-emerald-600">
            <ICONS.SquareCheck className="size-4" />
          </span>
          <span className="text-sm font-semibold text-gray-800">
            آخرین تسک‌ها
          </span>
        </div>
      </div>

      {(!hasLoaded || (isLoading && tasks.length === 0)) && !hasError ? (
        <div className="flex flex-1 flex-col items-center justify-center gap-2 py-8 text-xs text-gray-400">
          <ICONS.Loader className="size-6 animate-spin" />
          در حال بارگذاری تسک‌ها...
        </div>
      ) : hasError && tasks.length === 0 ? (
        <div className="flex flex-1 flex-col items-center justify-center gap-3 py-8 text-center">
          <ICONS.ServerCrash className="size-7 text-rose-500" />
          <p className="text-xs text-gray-500">
            مشکلی در دریافت تسک‌ها پیش آمد.
          </p>
          <button
            type="button"
            onClick={handleRetry}
            className="cursor-pointer rounded-md border border-gray-300 bg-white px-3 py-1.5 text-xs text-gray-700 transition-colors hover:bg-gray-100"
          >
            تلاش دوباره
          </button>
        </div>
      ) : tasks.length === 0 ? (
        <div className="flex flex-1 flex-col items-center justify-center gap-2 py-8 text-center">
          <span className="flex size-12 items-center justify-center rounded-full bg-white text-gray-400 shadow-sm">
            <ICONS.Task className="size-6" />
          </span>
          <p className="text-xs text-gray-500">تسکی یافت نشد</p>
        </div>
      ) : (
        <div className="flex flex-col gap-2">
          {tasks.map((task) => (
            <button
              key={task.id}
              type="button"
              onClick={() => handleOpenTask(task)}
              className="group w-full cursor-pointer rounded-lg border border-gray-200 bg-white py-1 px-2 flex items-start justify-between transition-all hover:border-gray-300 hover:shadow-sm"
            >
              <div className="">
                <div className="flex min-w-0 items-center gap-2">
                  <span
                    className="flex shrink-0 items-center"
                    title={TaskTypesLabel[task.type]}
                  >
                    {TaskTypesIcons[task.type]}
                  </span>
                  <span
                    className="truncate text-sm font-medium text-gray-800 transition-colors group-hover:text-primary-dark"
                    title={task.title}
                  >
                    {truncateText(task.title, 40)}
                  </span>
                </div>

                <div className="mt-2 flex min-w-0 items-center gap-2 text-[11px] text-gray-500">
                  <span className="truncate" title={task.taskBoardName}>
                    {task.taskBoardName || "-"}
                  </span>
                  {task.employeeName && (
                    <>
                      <span className="shrink-0 text-gray-300">•</span>
                      <span className="truncate" title={task.employeeName}>
                        {task.employeeName}
                      </span>
                    </>
                  )}
                </div>
              </div>

              <span className="flex items-center gap-1 text-[10px] text-gray-400">
                <ICONS.Clock className="size-3" />
                {ToShamsiDate(task.createDate, "date")}
              </span>
            </button>
          ))}
        </div>
      )}
    </div>
  );
};

export default LatestTasksPanel;
