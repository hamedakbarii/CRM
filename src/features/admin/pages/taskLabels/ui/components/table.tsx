import { useEffect } from "react";

import { ToShamsiDate } from "@/shared/lib/helper/dateTimeHelper";

import MuiTable from "@/shared/ui/table/muiTable";
import { TooltipUI } from "@/shared/ui/tooltipUI";

import { useTaskLabelsCtx } from "../context/hooks";

import { IColumn } from "@/shared/ui/table/muiTable";
import { IGetTaskLabelsResponse } from "../../services/models/getTaskLabels";
import { ICONS } from "@/shared/constants/icons";

export const Table = () => {
  const {
    states: {
      isLoading,
      taskLabelsList,
      selectedTaskLabel,
      pageNumber,
      pageSize,
    },
    actions: { setPageNumber, setPageSize, setSelectedTaskLabel },
    handlers: { getTaskLabelsList },
  } = useTaskLabelsCtx();

  useEffect(() => {
    getTaskLabelsList({});
  }, [pageNumber, pageSize]);

  const columns: IColumn<IGetTaskLabelsResponse["list"][number]>[] = [
    {
      key: "name",
      dataIndex: "name",
      title: "عنوان",
      width: 150,
    },
    {
      key: "color",
      dataIndex: "color",
      title: "رنگ",
      width: 60,
      render: (v: string) => (
        <div className="flex justify-center">
          {v.startsWith("#") ? (
            <span
              className="inline-block size-5.5 rounded-full"
              style={{
                backgroundColor: v,
              }}
            />
          ) : (
            <TooltipUI title="رنگی مناسبی تنظیم نشده است">
              <ICONS.NoColor className="size-5.5 text-gray-600" />
            </TooltipUI>
          )}
        </div>
      ),
    },
    {
      key: "createDate",
      dataIndex: "createDate",
      title: "تاریخ ایجاد",
      width: 150,
      render: (v) => ToShamsiDate(v),
    },
  ];

  return (
    <div className="h-full">
      <MuiTable
        loading={isLoading}
        rowKey="id"
        columns={columns}
        selectedRow={selectedTaskLabel}
        data={taskLabelsList?.list ?? []}
        pageNumber={taskLabelsList?.pagination.pageNumber}
        totalPages={taskLabelsList?.pagination.totalPages}
        totalCount={taskLabelsList?.pagination.totalCount}
        pageSize={taskLabelsList?.pagination.pageSize}
        onClick={setSelectedTaskLabel}
        onPaginationLoad={(pn, ps) => {
          setPageNumber(pn + 1);
          setPageSize(ps);
        }}
      />
    </div>
  );
};
