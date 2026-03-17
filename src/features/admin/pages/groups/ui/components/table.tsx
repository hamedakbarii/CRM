import { useEffect } from "react";

import { toggleGroup } from "../../services";

import toast from "@/shared/ui/toast";
import MuiTable from "@/shared/ui/table/muiTable";
import { PopoverCol } from "@/shared/ui/popoverCol";
import { ToggleButton } from "@/shared/ui/toggleButton";

import { useGroupsCtx } from "../context/hooks";

import { IColumn } from "@/shared/ui/table/muiTable";
import { IGetGroupsResponse } from "../../services/models/getGroups";

export const Table = () => {
  const {
    states: { isLoading, groupsList, selectedGroup, pageNumber, pageSize },
    actions: { setPageNumber, setPageSize, setSelectedGroup },
    handlers: { getGroupsList },
  } = useGroupsCtx();

  const handleToggle = async (id: number, signal: AbortSignal) => {
    const res = await toggleGroup(id, { signal });
    if (!res) return;

    const { message } = res;

    toast.success(message);
    getGroupsList({});
  };

  useEffect(() => {
    getGroupsList({});
  }, [pageNumber, pageSize]);

  const columns: IColumn<IGetGroupsResponse["list"][number]>[] = [
    {
      key: "name",
      dataIndex: "name",
      title: "عنوان",
      width: 150,
    },
    {
      key: "description",
      dataIndex: "description",
      title: "توضیحات",
      width: 250,
      render: (v) => <PopoverCol title={v} maxLengthValue={40} />,
    },
    {
      key: "status",
      dataIndex: "status",
      title: "وضعیت",
      width: 80,
      render: (v: boolean, r) => (
        <div className="flex justify-center">
          <ToggleButton
            currentStatus={v}
            onToggle={(_, signal) => handleToggle(r.id, signal)}
          />
        </div>
      ),
    },
  ];

  return (
    <div className="h-full">
      <MuiTable
        loading={isLoading}
        rowKey="id"
        columns={columns}
        selectedRow={selectedGroup}
        data={groupsList?.list ?? []}
        pageNumber={groupsList?.pagination.pageNumber}
        totalPages={groupsList?.pagination.totalPages}
        totalCount={groupsList?.pagination.totalCount}
        pageSize={groupsList?.pagination.pageSize}
        onClick={setSelectedGroup}
        onPaginationLoad={(pn, ps) => {
          setPageNumber(pn + 1);
          setPageSize(ps);
        }}
      />
    </div>
  );
};
