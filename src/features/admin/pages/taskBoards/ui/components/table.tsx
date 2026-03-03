import { useEffect } from "react";

import MuiTable from "@/shared/ui/table/muiTable";
import { PopoverCol } from "@/shared/ui/popoverCol";

import { useTaskBoardsCtx } from "../context/hooks";

import { IColumn } from "@/shared/ui/table/muiTable";
import { IGetTaskBoardsResponse } from "../../services/models/getTaskBoards";
import { ToShamsiDate } from "@/shared/lib/helper/dateTimeHelper";

export const Table = () => {
  const {
    states: {
      isLoading,
      taskBoardsList,
      selectedTaskBoard,
      pageNumber,
      pageSize,
    },
    actions: { setPageNumber, setPageSize, setSelectedTaskBoard },
    handlers: { getTaskBoardsList },
  } = useTaskBoardsCtx();

  useEffect(() => {
    getTaskBoardsList({});
  }, [pageNumber, pageSize]);

  const columns: IColumn<IGetTaskBoardsResponse["list"][number]>[] = [
    {
      key: "name",
      dataIndex: "name",
      title: "عنوان",
      width: 150,
    },
    {
      key: "createDate",
      dataIndex: "createDate",
      title: "تاریخ ایجاد",
      width: 150,
      render: (v) => ToShamsiDate(v),
    },
    {
      key: "description",
      dataIndex: "description",
      title: "توضیحات",
      render: (v) => <PopoverCol title={v} maxLengthValue={40} />,
      width: 250,
    },
  ];

  return (
    <div className="h-full">
      <MuiTable
        loading={isLoading}
        rowKey="id"
        columns={columns}
        selectedRow={selectedTaskBoard}
        data={taskBoardsList?.list ?? []}
        pageNumber={taskBoardsList?.pagination.pageNumber}
        totalPages={taskBoardsList?.pagination.totalPages}
        totalCount={taskBoardsList?.pagination.totalCount}
        pageSize={taskBoardsList?.pagination.pageSize}
        onClick={setSelectedTaskBoard}
        onPaginationLoad={(pn, ps) => {
          setPageNumber(pn + 1);
          setPageSize(ps);
        }}
      />
    </div>
  );
};
