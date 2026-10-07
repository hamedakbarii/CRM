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
} from "@/shared/constants/enums/taskStatus";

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
      width: 200,
      render: (v, r) => (
        <button
          type="button"
          className="hover:underline cursor-pointer flex items-center justify-center gap-2 w-full relative text-center m-0! p-0! text-[13px] text-primary-dark"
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
            <span className="absolute right-0">{TaskTypesIcons[r.type]}</span>
          </TooltipUI>
          <PopoverCol title={v} maxLengthValue={31} className="w-full" />
        </button>
      ),
    },
    {
      key: "taskStatus",
      dataIndex: "taskStatus",
      title: "وضعیت",
      width: 70,
      disabled: isLoading,
      render: (v: TaskStatus) => {
        const backgroundColor = TaskStatusColor[v];
        if (!backgroundColor)
          return (
            <div className="flex items-center justify-center">
              <p className="size-3.5 rounded-full bg-gray-400" />
            </div>
          );

        return (
          <div className="flex items-center justify-center">
            <p className="size-3.5 rounded-full" style={{ backgroundColor }} />
          </div>
        );
      },
    },
  ];

  return (
    <TasksProvider>
      <Card
        ishaveborders={false}
        title="آخرین تسک‌ها"
        className="w-full rounded-none"
        actions={<NewestTasksActions />}
      >
        <div className="h-full">
          <MuiTable
            loading={isLoading}
            rowKey="id"
            columns={columns}
            data={tasksList?.list ?? []}
            showHeader={false}
            tableFooter={
              <div className="flex justify-center w-full my-auto">
                <button
                  onClick={() => {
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
                  }}
                  className="text-black text-sm font-medium bg-gray-300 w-full h-10 cursor-pointer transition-all duration-300 hover:opacity-70"
                >
                  نمایش همه
                </button>
              </div>
            }
          />
        </div>
      </Card>
    </TasksProvider>
  );
};
