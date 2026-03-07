import { useEffect } from "react";
import { useLocation } from "react-router-dom";

import { ToShamsiDate } from "@/shared/lib/helper/dateTimeHelper";

import MuiTable from "@/shared/ui/table/muiTable";
import { PopoverCol } from "@/shared/ui/popoverCol";

import { useTasksCtx } from "../context/hooks";

import { IColumn } from "@/shared/ui/table/muiTable";
import { IGetTasksResponse } from "../../services/models/getTasks";
import { Priority, PriorityLabel } from "@/shared/constants/enums/priority";
import {
  TaskStatus,
  TaskStatusColor,
  TaskStatusLabel,
} from "@/shared/constants/enums/taskStatus";
import { AdminRoutes } from "@/app/routes/privateRoutes/admin/types";

export const Table = () => {
  const location = useLocation();
  const {
    states: { isLoading, tasksList, selectedTask, pageNumber, pageSize },
    actions: { setPageNumber, setPageSize, setSelectedTask },
    handlers: { getTasksList },
  } = useTasksCtx();

  useEffect(() => {
    if (location.pathname === AdminRoutes.Tasks) getTasksList({});
  }, [pageNumber, pageSize, location.pathname]);

  const columns: IColumn<IGetTasksResponse["list"][number]>[] = [
    {
      key: "title",
      dataIndex: "title",
      title: "عنوان",
      width: 120,
      render: (v) => <PopoverCol title={v} maxLengthValue={25} />,
    },
    {
      key: "taskBoardName",
      dataIndex: "taskBoardName",
      title: "نام بورد",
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
      key: "priority",
      dataIndex: "priority",
      title: "اولویت",
      render: (v: Priority) => PriorityLabel[v],
      width: 120,
    },
    {
      key: "taskStatus",
      dataIndex: "taskStatus",
      title: "وضعیت",
      width: 120,
      render: (v: TaskStatus) => (
        <div className="flex items-center justify-center gap-2">
          <span
            className="inline-block size-3 rounded-full"
            style={{
              backgroundColor: TaskStatusColor[v],
            }}
          />
          <span>{TaskStatusLabel[v]}</span>
        </div>
      ),
    },
    {
      key: "createDate",
      dataIndex: "createDate",
      title: "تاریخ ایجاد",
      width: 120,
      render: (v) => ToShamsiDate(v),
    },
    {
      key: "dueDate",
      dataIndex: "dueDate",
      title: "ددلاین",
      width: 120,
      render: (v) => ToShamsiDate(v),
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
