import { useEffect } from "react";
import { useLocation, useNavigate } from "react-router-dom";

import { toPersianDigits } from "@/shared/lib/helper/dateTimeHelper";

import toast from "@/shared/ui/toast";
import MuiTable from "@/shared/ui/table/muiTable";
import { PopoverCol } from "@/shared/ui/popoverCol";
import { ButtonUI } from "@/shared/ui/buttonUI";
import { useTabCtx } from "@/app/providers/tabProvider/hooks";
import { TooltipUI } from "@/shared/ui/tooltipUI";

import { useTasksCtx } from "../context/hooks";

import { IColumn } from "@/shared/ui/table/muiTable";
import { IGetTasksResponse } from "../../services/models/getTasks";
import { Priority, PriorityLabel } from "@/shared/constants/enums/priority";
import {
  TaskStatus,
  TaskStatusColor,
  TaskStatusLabel,
} from "@/shared/constants/enums/taskStatus";
import {
  AdminRoutes,
  AdminRoutesLabel,
} from "@/app/routes/privateRoutes/admin/types";
import {
  TaskTypesIcons,
  TaskTypesLabel,
} from "@/shared/constants/enums/taskType";

const copyText = async (text: string) => {
  try {
    if (navigator.clipboard && window.isSecureContext) {
      await navigator.clipboard.writeText(text);
    } else {
      const textArea = document.createElement("textarea");
      textArea.value = text;
      textArea.style.position = "fixed";
      textArea.style.left = "-9999px";
      document.body.appendChild(textArea);
      textArea.focus();
      textArea.select();
      document.execCommand("copy");
      document.body.removeChild(textArea);
    }
    toast.success("اطلاعات تسک کپی شد");
  } catch {
    toast.error("کپی اطلاعات با خطا مواجه شد");
  }
};

export const Table = () => {
  const {
    states: { tabItems },
    handlers: { onNavigate },
  } = useTabCtx();
  const location = useLocation();
  const navigate = useNavigate();
  const {
    states: { isLoading, tasksList, selectedTask, pageNumber, pageSize },
    actions: { setPageNumber, setPageSize, setSelectedTask },
    handlers: { getTasksList },
  } = useTasksCtx();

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

    // TODO: When Production is on https UnComment below and remove the copy text
    // navigator.clipboard.writeText(text);

    // toast.success("اطلاعات تسک کپی شد");
    copyText(text);
  };

  useEffect(() => {
    if (location.pathname === AdminRoutes.Tasks) getTasksList({});
  }, [pageNumber, pageSize, location.pathname]);

  const columns: IColumn<IGetTasksResponse["list"][number]>[] = [
    {
      key: "id",
      dataIndex: "id",
      title: "کد",
      width: 60,
      render: (v, r) => (
        <ButtonUI
          onClick={(e) => handleCopy(e, r)}
          className="!shadow-none !bg-transparent !min-w-fit !text-slate-700 !rounded-full !p-1 !m-0"
        >
          {toPersianDigits(v)}
        </ButtonUI>
      ),
    },
    {
      key: "title",
      dataIndex: "title",
      title: "عنوان",
      width: 130,
      render: (v, r) => (
        <button
          type="button"
          className="hover:underline cursor-pointer flex items-center justify-center gap-2 w-full relative pr-5"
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
          <PopoverCol title={v} maxLengthValue={20} className="w-full" />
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
      width: 170,
      render: (v) => <PopoverCol title={v ?? "-"} maxLengthValue={25} />,
    },
    {
      key: "customerName",
      dataIndex: "customerName",
      title: "مشتری",
      width: 120,
      render: (v: string[]) => (
        <PopoverCol
          title={v.length > 0 ? v.join("، ") : "-"}
          maxLengthValue={25}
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
        selectedRow={selectedTask}
        data={tasksList?.list ?? []}
        pageNumber={tasksList?.pagination.pageNumber}
        totalPages={tasksList?.pagination.totalPages}
        totalCount={tasksList?.pagination.totalCount}
        pageSize={tasksList?.pagination.pageSize}
        onClick={setSelectedTask}
        onPaginationLoad={(pn, ps) => {
          setPageNumber(pn + 1);
          setPageSize(ps);
        }}
      />
    </div>
  );
};
