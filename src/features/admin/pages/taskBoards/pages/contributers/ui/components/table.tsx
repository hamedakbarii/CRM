import { useEffect } from "react";

import { ToShamsiDate } from "@/shared/lib/helper/dateTimeHelper";

import MuiTable from "@/shared/ui/table/muiTable";

import { useTaskBoardContributersCtx } from "../context/hooks";

import { IColumn } from "@/shared/ui/table/muiTable";
import { IGetTaskBoardContributersResponse } from "../../services/models/getTaskBoardContributers";

export const Table = () => {
  const {
    states: {
      isLoading,
      taskBoardContributersList,
      selectedTaskBoardContributer,
      pageNumber,
      pageSize,
    },
    actions: { setPageNumber, setPageSize, setSelectedTaskBoardContributer },
    handlers: { getTaskBoardContributersList },
  } = useTaskBoardContributersCtx();

  useEffect(() => {
    getTaskBoardContributersList({});
  }, [pageNumber, pageSize]);

  const columns: IColumn<IGetTaskBoardContributersResponse["list"][number]>[] =
    [
      {
        key: "employeeName",
        dataIndex: "employeeName",
        title: "نام کارمند",
        width: 250,
      },
      {
        key: "taskBoardName",
        dataIndex: "taskBoardName",
        title: "نام بورد",
        width: 250,
      },
      {
        key: "createDate",
        dataIndex: "createDate",
        title: "تاریخ افزودن",
        render: (v) => ToShamsiDate(v),
        width: 250,
      },
    ];

  return (
    <div className="h-full">
      <MuiTable
        loading={isLoading}
        rowKey="id"
        columns={columns}
        selectedRow={selectedTaskBoardContributer}
        data={taskBoardContributersList?.list ?? []}
        pageNumber={taskBoardContributersList?.pagination.pageNumber}
        totalPages={taskBoardContributersList?.pagination.totalPages}
        totalCount={taskBoardContributersList?.pagination.totalCount}
        pageSize={taskBoardContributersList?.pagination.pageSize}
        onClick={setSelectedTaskBoardContributer}
        onPaginationLoad={(pn, ps) => {
          setPageNumber(pn + 1);
          setPageSize(ps);
        }}
      />
    </div>
  );
};
