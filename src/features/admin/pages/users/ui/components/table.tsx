import { useEffect } from "react";

import { toPersianDigits } from "@/shared/lib/helper/dateTimeHelper";

import MuiTable from "@/shared/ui/table/muiTable";

import { useUsersCtx } from "../context/hooks";

import { IColumn } from "@/shared/ui/table/muiTable";
import { IGetUsersResponse } from "../../services/models/getUsers";

export const Table = () => {
  const {
    states: { isLoading, usersList, selectedUser, pageNumber, pageSize },
    actions: { setPageNumber, setPageSize, setSelectedUser },
    handlers: { getUsersList },
  } = useUsersCtx();

  useEffect(() => {
    getUsersList({});
  }, [pageNumber, pageSize]);

  const columns: IColumn<IGetUsersResponse["list"][number]>[] = [
    {
      key: "name",
      dataIndex: "name",
      title: "نام",
      
    },
    {
      key: "userName",
      dataIndex: "userName",
      title: "نام کاربری",
    },
    {
      key: "email",
      dataIndex: "email",
      title: "ایمیل",
      render: (v) => (v ? v : "-"),
    },
    {
      key: "phoneNumber",
      dataIndex: "phoneNumber",
      title: "شماره همراه",
      render: (v) => (v ? toPersianDigits(v) : "-"),
    },
  ];

  return (
    <div className="h-full">
      <MuiTable
        loading={isLoading}
        rowKey="userId"
        columns={columns}
        selectedRow={selectedUser}
        data={usersList?.list ?? []}
        pageNumber={usersList?.pagination.pageNumber}
        totalPages={usersList?.pagination.totalPages}
        totalCount={usersList?.pagination.totalCount}
        pageSize={usersList?.pagination.pageSize}
        onClick={setSelectedUser}
        onPaginationLoad={(pn, ps) => {
          console.log(pn);
          setPageNumber(pn + 1);
          setPageSize(ps);
        }}
      />
    </div>
  );
};
