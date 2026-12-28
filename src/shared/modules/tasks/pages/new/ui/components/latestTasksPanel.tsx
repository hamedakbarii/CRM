/* eslint-disable react-hooks/set-state-in-effect */
import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";

import { useAbortableCall } from "@/shared/hooks/useAbortableCall";
import { getTasks } from "@/shared/modules/tasks/services";
import { getTaskSprintList } from "@/features/employee/pages/reports/services";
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
import { ToShamsiDate } from "@/shared/lib/helper/dateTimeHelper";
import { toPersianDigit } from "@/shared/lib/helper/stringHelper";

interface LatestTasksPanelProps {
  employeeId?: number | string;
}

type LatestTaskTab = "done" | "actioned";

interface LatestTaskItem {
  key: string | number;
  code?: string | number;
  title: string;
  type?: number;
  subtitle?: string;
  employeeName?: string;
  date?: string | null;
}

const SPRINT_ACTIONED_STATUS = 2;
const MAX_ITEMS = 10;

const formatDate = (value?: string | null) => {
  if (!value) return null;
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return null;
  return ToShamsiDate(value, "date");
};

const extractSprintList = (response: any): any[] => {
  const container = response?.value ?? response?.data ?? response ?? {};
  return Array.isArray(container?.list) ? container.list : [];
};

const LatestTasksPanel = ({ employeeId }: LatestTasksPanelProps) => {
  const navigate = useNavigate();
  const {
    states: { tabItems },
    handlers: { onNavigate },
  } = useTabCtx();

  const [activeTab, setActiveTab] = useState<LatestTaskTab>("done");
  const [tasks, setTasks] = useState<LatestTaskItem[]>([]);
  const [hasError, setHasError] = useState(false);
  const [hasLoaded, setHasLoaded] = useState(false);

  const { isPending: isLoading, onSubmit: loadTasks } = useAbortableCall(
    async ({ signal }) => {
      const normalizedEmployeeId =
        employeeId !== undefined && employeeId !== null && employeeId !== ""
          ? Number(employeeId)
          : undefined;
      const validEmployeeId =
        normalizedEmployeeId !== undefined &&
        Number.isFinite(normalizedEmployeeId)
          ? normalizedEmployeeId
          : undefined;

      if (activeTab === "actioned") {
        const response = await getTaskSprintList(
          {
            EmployeeId: validEmployeeId,
            SprintActionStatus: SPRINT_ACTIONED_STATUS,
            pageNumber: 1,
            pageSize: MAX_ITEMS,
          },
          { signal },
        );

        const list: LatestTaskItem[] = extractSprintList(response)
          .filter((item: any) => item && typeof item === "object")
          .map((item: any, index: number) => {
            const title = String(item.taskTitle ?? item.title ?? "-");
            const code =
              item.taskCode !== undefined && item.taskCode !== null
                ? `#${item.taskCode}`
                : "";
            return {
              key: `actioned-${item.id ?? index}`,
              code: item.taskCode ?? item.code,
              title,
              subtitle: [code, item.sprintStatus ?? item.status ?? ""]
                .filter(Boolean)
                .join(" • "),
              date: formatDate(item.createAt ?? item.createDate),
            };
          });

        return list.slice(0, MAX_ITEMS);
      }

      const { data } = await getTasks(
        {
          OrderBy: OrderBy.Id,
          OrderType: OrderTypes.Descending,
          PageNumber: 1,
          PageSize: MAX_ITEMS,
          EmployeeIds:
            validEmployeeId !== undefined ? [validEmployeeId] : undefined,
        },
        { signal },
      );

      const list: LatestTaskItem[] = (data?.list ?? []).map((task) => ({
        key: task.id,
        code: task.code,
        title: task.title,
        type: task.type,
        subtitle: task.taskBoardName || "-",
        employeeName: task.employeeName,
        date: task.createDate,
      }));

      return list;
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
    setTasks([]);
    setHasError(false);
    setHasLoaded(false);
    loadTasks();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [employeeId, activeTab]);

  const handleOpenTask = (task: LatestTaskItem) => {
    if (task.code === undefined || task.code === null || task.code === "")
      return;
    const path = `${AdminRoutes.Tasks}/${task.code}`;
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

  const tabs: { key: LatestTaskTab; label: string }[] = [
    { key: "done", label: "انجام شده" },
    { key: "actioned", label: "اقدام شده" },
  ];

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

      <div className="flex shrink-0 items-center gap-1 rounded-lg border border-gray-200 bg-gray-50 p-1">
        {tabs.map((tab) => (
          <button
            key={tab.key}
            type="button"
            onClick={() => setActiveTab(tab.key)}
            className={`flex-1 cursor-pointer rounded-md px-2 py-1 text-xs font-medium transition-colors ${
              activeTab === tab.key
                ? "bg-white text-gray-800 shadow-sm"
                : "text-gray-500 hover:text-gray-700"
            }`}
          >
            {tab.label}
          </button>
        ))}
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
              key={task.key}
              type="button"
              onClick={() => handleOpenTask(task)}
              className="group w-full cursor-pointer rounded-lg border border-gray-200 bg-white py-1 px-2 flex items-start justify-between transition-all hover:border-gray-300 hover:shadow-sm"
            >
              <div className="">
                <div className="flex min-w-0 items-center gap-2">
                  {task.type !== undefined && (
                    <span
                      className="flex shrink-0 items-center"
                      title={
                        TaskTypesLabel[task.type as keyof typeof TaskTypesLabel]
                      }
                    >
                      {TaskTypesIcons[task.type as keyof typeof TaskTypesIcons]}
                    </span>
                  )}
                  <span
                    className="truncate text-sm font-medium text-gray-800 transition-colors group-hover:text-primary-dark"
                    title={task.title}
                  >
                    {toPersianDigit(task.code)}-{truncateText(task.title, 40)}
                  </span>
                </div>

                <div className="mt-2 flex min-w-0 items-center gap-2 text-[11px] text-gray-500">
                  <span className="truncate" title={task.subtitle}>
                    {task.subtitle || "-"}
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

              {formatDate(task.date) && (
                <span className="flex gap-1 text-[10px] text-gray-400">
                  <ICONS.Clock className="size-3" />
                  {formatDate(task.date)}
                </span>
              )}
            </button>
          ))}
        </div>
      )}
    </div>
  );
};

export default LatestTasksPanel;
