import { useEffect } from "react";
import { useLocation } from "react-router-dom";

import { toPersianDigits } from "@/shared/lib/helper/dateTimeHelper";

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
      key: "id",
      dataIndex: "id",
      title: "کد",
      width: 60,
      render: (v) => toPersianDigits(v),
    },
    {
      key: "title",
      dataIndex: "title",
      title: "عنوان",
      width: 120,
      render: (v) => <PopoverCol title={v} maxLengthValue={25} />,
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
