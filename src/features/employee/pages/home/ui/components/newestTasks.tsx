import { useEffect, useState } from "react";

import { useAbortableCall } from "@/shared/hooks/useAbortableCall";
import { toPersianDigits } from "@/shared/lib/helper/dateTimeHelper";
import { getTasks } from "@/shared/modules/tasks/services";
import { useTabCtx } from "@/app/providers/tabProvider/hooks";

import { ButtonUI } from "@/shared/ui/buttonUI";
import toast from "@/shared/ui/toast";
import { Card } from "@/shared/ui/card";
import { PopoverCol } from "@/shared/ui/popoverCol";
import MuiTable from "@/shared/ui/table/muiTable";

import { OrderBy } from "@/shared/constants/enums/orderBy";
import { IColumn } from "@/shared/ui/table/muiTable";
import { IGetTasksResponse } from "@/shared/modules/tasks/services/models/getTasks";
import {
  AdminRoutes,
  AdminRoutesLabel,
} from "@/app/routes/privateRoutes/admin/types";
import {
  TaskStatus,
  TaskStatusColor,
  TaskStatusLabel,
} from "@/shared/constants/enums/taskStatus";
import { Priority, PriorityLabel } from "@/shared/constants/enums/priority";

export const NewestTasks = () => {
  const {
    states: { tabItems },
    handlers: { onNavigate },
  } = useTabCtx();

  const [tasksList, setTasksList] = useState<IGetTasksResponse | null>(null);
  const [pageNumber, setPageNumber] = useState(1);
  const [pageSize, setPageSize] = useState(10);

  const { isPending: isLoading, onSubmit: getTasksList } =
    useAbortableCall<IGetTasksResponse | null>(
      async ({ signal }) => {
        const { data } = await getTasks(
          {
            OrderBy: OrderBy.Newest,
            PageNumber: pageNumber,
            PageSize: pageSize,
          },
          { signal }
        );
        if (!data) return null;

        return data;
      },
      (data) => {
        setTasksList(data);
      },
      (error) => console.log("ERROR_IN_GETTING_TASKS_LIST", error)
    );

  const handleCopy = (
    e: React.MouseEvent<HTMLButtonElement, MouseEvent>,
    task: IGetTasksResponse["list"][number]
  ) => {
    e.stopPropagation();

    let text = `تسک ${toPersianDigits(task.id)}: ${task.title}`;
    if (task.customerName.length > 0) {
      text += `\n مشتری: ${task.customerName.join("، ")}`;
    }
    if (task.lables.length > 0) {
      text += `\n برچسب: ${task.lables.map((l) => l.name).join("، ")}`;
    }
    text += `\n انجام دهنده: مهندس ${task.employeeName}`;
    text += `\n لینک تسک: ${window.location.href}/${task.id}`;

    navigator.clipboard.writeText(text);

    toast.success("اطلاعات تسک کپی شد");
  };

  useEffect(() => {
    getTasksList();
  }, []);

  const columns: IColumn<IGetTasksResponse["list"][number]>[] = [
    {
      key: "id",
      dataIndex: "id",
      title: "کد",
      width: 60,
      render: (v, r) => (
        <ButtonUI
          onClick={(e) => handleCopy(e, r)}
          className="!shadow-none !bg-transparent !min-w-fit !text-slate-700 !rounded-full !p-2 !m-0"
        >
          {toPersianDigits(v)}
        </ButtonUI>
      ),
    },
    {
      key: "title",
      dataIndex: "title",
      title: "عنوان",
      width: 120,
      render: (v, r) => (
        <button
          type="button"
          className="hover:underline cursor-pointer"
          onClick={() => {
            const path = `${AdminRoutes.Tasks}/${r.id}`;
            const exist = tabItems.find((t) => t.path === path);
            if (!exist) {
              onNavigate({
                title: `${AdminRoutesLabel[AdminRoutes.EditTask]} ${v}`,
                path,
              });
            }
          }}
        >
          {v}
        </button>
      ),
    },
    {
      key: "taskStatus",
      dataIndex: "taskStatus",
      title: "وضعیت",
      width: 120,
      render: (v: TaskStatus) => {
        const backgroundColor = TaskStatusColor[v];
        if (!backgroundColor)
          return (
            <div className="flex items-center justify-center">
              <p className="size-fit py-1.5 px-4 rounded-sm bg-gray-400">
                نامشخص
              </p>
            </div>
          );

        return (
          <div className="flex items-center justify-center">
            <p
              className="size-fit py-1.5 px-4 rounded-sm"
              style={{
                backgroundColor,
              }}
            >
              {TaskStatusLabel[v]}
            </p>
          </div>
        );
      },
    },
    {
      key: "priority",
      dataIndex: "priority",
      title: "اولویت",
      render: (v: Priority) => PriorityLabel[v],
      width: 120,
    },
    {
      key: "creatorName",
      dataIndex: "creatorName",
      title: "ایحاد کننده",
      width: 120,
      render: (v) => <PopoverCol title={v ?? "-"} maxLengthValue={25} />,
    },
    {
      key: "employeeName",
      dataIndex: "employeeName",
      title: "انجام دهنده",
      width: 120,
      render: (v) => <PopoverCol title={v ?? "-"} maxLengthValue={25} />,
    },
    {
      key: "customerName",
      dataIndex: "customerName",
      title: "مشتری",
      width: 120,
      render: (v) => <PopoverCol title={v ?? "-"} maxLengthValue={25} />,
    },
    {
      key: "labels",
      dataIndex: "labels",
      title: "برچسب",
      width: 120,
      render: (v) => (
        <PopoverCol title={v ? v.join(", ") : "-"} maxLengthValue={25} />
      ),
    },
  ];

  return (
    <Card title="آخرین تسک‌ها" className="w-1/2">
      <div className="h-11/12">
        <MuiTable
          loading={isLoading}
          rowKey="id"
          columns={columns}
          data={tasksList?.list ?? []}
          pageNumber={tasksList?.pagination.pageNumber}
          totalPages={tasksList?.pagination.totalPages}
          totalCount={tasksList?.pagination.totalCount}
          pageSize={tasksList?.pagination.pageSize}
          onPaginationLoad={(pn, ps) => {
            setPageNumber(pn + 1);
            setPageSize(ps);
          }}
        />
      </div>
    </Card>
  );
};
