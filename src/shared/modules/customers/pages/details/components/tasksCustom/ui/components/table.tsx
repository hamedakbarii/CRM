import { useEffect } from "react";
import { useLocation, useNavigate } from "react-router-dom";

import { toPersianDigits } from "@/shared/lib/helper/dateTimeHelper";
import { copyToClipboard } from "@/shared/lib/helper/copyToClipboard";

import toast from "@/shared/ui/toast";
import MuiTable from "@/shared/ui/table/muiTable";
import { PopoverCol } from "@/shared/ui/popoverCol";
import { ButtonUI } from "@/shared/ui/buttonUI";
import { useTabCtx } from "@/app/providers/tabProvider/hooks";
import { TooltipUI } from "@/shared/ui/tooltipUI";

import { useTasksCtx } from "../context/hooks";

import { IColumn } from "@/shared/ui/table/muiTable";
import { IGetTasksResponse } from "@/shared/modules/tasks/services/models/getTasks";
import { Priority, PriorityLabel } from "@/shared/constants/enums/priority";
import {
  TaskStatus,
  TaskStatusColor,
} from "@/shared/constants/enums/taskStatus";
import {
  AdminRoutes,
  AdminRoutesLabel,
} from "@/app/routes/privateRoutes/admin/types";
import {
  TaskTypesIcons,
  TaskTypesLabel,
} from "@/shared/constants/enums/taskType";
const BASE_URL =
  import.meta.env.VITE_REACT_APP_BASE_URL?.replace(/\/api\/?$/, "") ?? "";

export const Table = () => {
  const {
    states: { tabItems },
    handlers: { onNavigate },
  } = useTabCtx();

  const location = useLocation();
  const navigate = useNavigate();

  const {
    states: { isLoading, tasksList, pageNumber, pageSize },
    actions: { setPageNumber, setPageSize },
    handlers: { getTasksList },
  } = useTasksCtx();

  const handleCopy = async (
    e: React.MouseEvent<HTMLButtonElement, MouseEvent>,
    task: IGetTasksResponse["list"][number],
  ) => {
    e.stopPropagation();

    let text = `تسک ${toPersianDigits(task.code)} : ${task.title}`;
    if (Array.isArray(task.customerName) && task.customerName.length > 0) {
      text += `\n مشتری: ${task.customerName.join("، ")}`;
    }
    text += `\n اولویت تسک : ${PriorityLabel[task.priority]}`;
    text += `\n نام محصول: ${task.taskBoardName}`;
    text += `\n انجام دهنده: مهندس ${task.employeeName}`;
    text += `\nلینک تسک: ${BASE_URL}tasks/${task.code}`;

    const { isSuccess } = await copyToClipboard(text);
    if (isSuccess) toast.success("اطلاعات تسک کپی شد");
    else toast.error("کپی اطلاعات با خطا مواجه شد");
  };

  useEffect(() => {
    if (location.pathname.includes(`${AdminRoutes.Customers}/details`))
      getTasksList();
  }, [pageNumber, pageSize, location.pathname]);

  const columns: IColumn<IGetTasksResponse["list"][number]>[] = [
    {
      key: "code",
      dataIndex: "code",
      title: "کد",
      width: 60,
      render: (v, r) => (
        <ButtonUI
          onClick={(e) => handleCopy(e, r)}
          className="!shadow-none !bg-transparent !min-w-fit !text-slate-700 !rounded-full !p-1 !m-0 text-xs!"
        >
          {toPersianDigits(v)}
        </ButtonUI>
      ),
    },
    {
      key: "title",
      dataIndex: "title",
      title: "عنوان",
      width: 180,
      render: (v, r) => (
        <button
          type="button"
          className="hover:underline cursor-pointer flex items-center justify-center gap-2 w-full relative pr-5 text-xs text-primary-dark hover:underline"
          onClick={() => {
            const path = `${AdminRoutes.Tasks}/${r.code}`;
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
          <PopoverCol title={v} maxLengthValue={30} className="w-full" />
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
              <p className="size-3.5 rounded-full bg-gray-400" />
            </div>
          );
        return (
          <div className="flex items-center justify-center">
            <p
              className="size-3.5 rounded-full"
              style={{
                backgroundColor,
              }}
            />
          </div>
        );
      },
    },
    {
      key: "priority",
      dataIndex: "priority",
      title: "اولویت",
      render: (v: Priority) => (
        <span className="text-xs">{PriorityLabel[v]}</span>
      ),
      width: 120,
    },
    {
      key: "creatorName",
      dataIndex: "creatorName",
      title: "ایجاد کننده",
      width: 120,
      render: (v) => (
        <PopoverCol title={v ?? "-"} maxLengthValue={25} className="text-xs" />
      ),
    },
    {
      key: "employeeName",
      dataIndex: "employeeName",
      title: "انجام دهنده",
      width: 170,
      render: (v) => (
        <PopoverCol title={v ?? "-"} maxLengthValue={25} className="text-xs" />
      ),
    },
    {
      key: "customerName",
      dataIndex: "customerName",
      title: "مشتری",
      width: 120,
      render: (v: string[] | undefined) => (
        <PopoverCol
          title={v && v.length > 0 ? v.join("، ") : "-"}
          maxLengthValue={25}
          className="text-xs"
        />
      ),
    },
    {
      key: "lables",
      dataIndex: "lables",
      title: "برچسب",
      width: 150,
      render: (v: { id: number; name: string }[]) => (
        <PopoverCol
          title={v ? v.map((v) => v.name).join(", ") : "-"}
          maxLengthValue={25}
          className="text-xs"
        />
      ),
    },
  ];

  return (
    <div className="h-full">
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
  );
};
