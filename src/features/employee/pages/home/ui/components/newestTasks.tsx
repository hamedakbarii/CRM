import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { useAbortableCall } from "@/shared/hooks/useAbortableCall";
import { toPersianDigits } from "@/shared/lib/helper/dateTimeHelper";
import { getTasks } from "@/shared/modules/tasks/services";
import { useTabCtx } from "@/app/providers/tabProvider/hooks";
import { copyToClipboard } from "@/shared/lib/helper/copyToClipboard";
import { ButtonUI } from "@/shared/ui/buttonUI";
import toast from "@/shared/ui/toast";
import { Card } from "@/shared/ui/card";
import { PopoverCol } from "@/shared/ui/popoverCol";
import MuiTable from "@/shared/ui/table/muiTable";
import { TooltipUI } from "@/shared/ui/tooltipUI";
import { OrderBy } from "@/shared/constants/enums/orderBy";
import { IColumn } from "@/shared/ui/table/muiTable";
import { IGetTasksResponse } from "@/shared/modules/tasks/services/models/getTasks";
import {
  AdminRoutes,
  AdminRoutesLabel,
} from "@/app/routes/privateRoutes/admin/types";
import {
  TaskTypesIcons,
  TaskTypesLabel,
} from "@/shared/constants/enums/taskType";
import { NewestTasksActions } from "./actions/newestTasksActions";
import { TasksProvider } from "@/shared/modules/tasks/ui/context";
import { OrderTypes } from "@/shared/constants/enums/orderTypes";
import {
  TaskStatus,
  TaskStatusColor,
  TaskStatusLabel,
} from "@/shared/constants/enums/taskStatus";
import { ICONS } from "@/shared/constants/icons";
import { ShowAllButton } from "@/shared/ui/showAllButton";

export const NewestTasks = () => {
  const navigate = useNavigate();

  const {
    states: { tabItems },
    handlers: { onNavigate },
  } = useTabCtx();

  const [tasksList, setTasksList] = useState<IGetTasksResponse | null>(null);

  const { isPending: isLoading, onSubmit: getTasksList } =
    useAbortableCall<IGetTasksResponse | null>(
      async ({ signal }) => {
        const { data } = await getTasks(
          {
            OrderBy: OrderBy.Id,
            OrderType: OrderTypes.Descending,
            PageNumber: 1,
            PageSize: 9,
          },
          { signal },
        );
        if (!data) return null;
        return data;
      },
      (data) => {
        setTasksList(data);
      },
      (error) => console.log("ERROR_IN_GETTING_TASKS_LIST", error),
    );

  const handleCopy = async (
    e: React.MouseEvent<HTMLButtonElement, MouseEvent>,
    task: IGetTasksResponse["list"][number],
  ) => {
    e.stopPropagation();

    const baseUrl = window.location.origin;
    const taskLink = `${baseUrl}${AdminRoutes.Tasks}/${task.id}`;

    let text = `تسک ${toPersianDigits(task.id)}: ${task.title}`;
    if (task.customerName.length > 0) {
      text += `\n مشتری: ${task.customerName.join("، ")}`;
    }
    text += `\n نام محصول: ${task.taskBoardName}`;
    text += `\n انجام دهنده: مهندس ${task.employeeName}`;
    text += `\n لینک تسک: ${taskLink}`;

    const { isSuccess } = await copyToClipboard(text);
    if (isSuccess) toast.success("اطلاعات تسک کپی شد");
    else toast.error("کپی اطلاعات با خطا مواجه شد");
  };

  useEffect(() => {
    getTasksList();
  }, []);

  const columns: IColumn<IGetTasksResponse["list"][number]>[] = [
    {
      key: "id",
      dataIndex: "id",
      title: "کد",
      width: 40,
      render: (v, r) => (
        <ButtonUI
          onClick={(e) => handleCopy(e, r)}
          className="!shadow-none !bg-transparent !min-w-fit !text-slate-700 !rounded-full !m-0 !p-0"
        >
          {toPersianDigits(v)}
        </ButtonUI>
      ),
    },
    {
      key: "title",
      dataIndex: "title",
      title: "عنوان",
      width: 160,
      render: (v, r) => (
        <button
          type="button"
          className="hover:underline cursor-pointer flex items-center justify-start gap-1.5 w-full relative m-0! p-0! text-[13px] text-primary-dark"
          onClick={() => {
            const path = `${AdminRoutes.Tasks}/${r.id}`;
            const exist = tabItems.find((t) => t.path === path);
            if (!exist) {
              onNavigate({
                title: `${AdminRoutesLabel[AdminRoutes.EditTask]} ${v}`,
                path,
              });
            } else {
              navigate(path);
            }
          }}
        >
          <TooltipUI title={TaskTypesLabel[r.type]}>
            <span className="flex shrink-0 items-center">
              {TaskTypesIcons[r.type]}
            </span>
          </TooltipUI>
          <PopoverCol
            title={v}
            maxLengthValue={20}
            className="min-w-0 flex-1 truncate text-right"
          />
        </button>
      ),
    },
    {
      key: "taskStatus",
      dataIndex: "taskStatus",
      title: "وضعیت",
      width: 110,
      disabled: isLoading,
      render: (v: TaskStatus) => {
        const backgroundColor = TaskStatusColor[v] ?? "#9ca3af";

        return (
          <div className="flex items-center justify-center">
            <span className="max-w-full gap-1.5 rounded-full border border-gray-200/70 bg-white px-2 py-0.5 text-[10px] text-gray-600 w-20 flex justify-center items-center">
              <span
                className="size-2 shrink-0 rounded-full"
                style={{ backgroundColor }}
              />
              <span className="truncate">{TaskStatusLabel[v] ?? "-"}</span>
            </span>
          </div>
        );
      },
    },
  ];

  const handleShowAll = () => {
    const path = `${AdminRoutes.Tasks}`;
    const exist = tabItems.find((t) => t.path === path);
    if (!exist) {
      onNavigate({
        title: `${AdminRoutesLabel[AdminRoutes.Tasks]}`,
        path,
      });
    } else {
      navigate(path);
    }
  };

  const tasksCount = tasksList?.list?.length ?? 0;

  return (
    <TasksProvider>
      <Card
        title={
          <span className="flex items-center gap-2">
            <span className="flex size-7 items-center justify-center rounded-lg bg-emerald-50 text-emerald-600">
              <ICONS.SquareCheck className="size-4" />
            </span>
            <span className="text-sm font-semibold text-gray-800">
              آخرین تسک‌ها
            </span>
            {tasksCount > 0 && (
              <span className="rounded-full bg-gray-100 px-1.5 py-0.5 text-[10px] font-medium text-gray-500">
                {toPersianDigits(tasksCount)}
              </span>
            )}
          </span>
        }
        className="w-full h-[360px] flex flex-col overflow-hidden bg-white shadow-sm"
        bodyClassName="flex min-h-0 flex-1 flex-col p-2"
        actions={<NewestTasksActions />}
      >
        <div className="dashboard-scroll relative min-h-0 flex-1 overflow-hidden">
          <MuiTable
            loading={isLoading}
            rowKey="id"
            columns={columns}
            data={tasksList?.list ?? []}
            showHeader={false}
            boxProps={{ className: "!min-h-0 border-gray-100" }}
          />
        </div>

        <ShowAllButton onClick={handleShowAll} />
      </Card>
    </TasksProvider>
  );
};
