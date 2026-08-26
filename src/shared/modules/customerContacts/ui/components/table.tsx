import { useEffect } from "react";

import { toPersianDigits } from "@/shared/lib/helper/dateTimeHelper";

import MuiTable from "@/shared/ui/table/muiTable";

import { useCustomerContactsCtx } from "../context/hooks";

import { IColumn } from "@/shared/ui/table/muiTable";
import { IGetCustomerContactsResponse } from "../../services/models/getCustomerContacts";
import {
  JobPosition,
  JobPositionLabels,
} from "@/shared/constants/enums/jobPosition";
import { BadgeUI } from "@/shared/ui/badgeUI";

export const Table = () => {
  const {
    states: {
      isLoading,
      customerContactsList,
      selectedCustomerContact,
      pageNumber,
      pageSize,
    },
    // actions: { setPageNumber, setPageSize, setSelectedCustomerContact },
    handlers: { getCustomerContactsList },
  } = useCustomerContactsCtx();

  useEffect(() => {
    getCustomerContactsList({});
  }, [pageNumber, pageSize]);

  const columns: IColumn<IGetCustomerContactsResponse>[] = [
    {
      key: "fullName",
      dataIndex: "fullName",
      title: "نام",
    },
    {
      key: "phone",
      dataIndex: "phone",
      title: "شماره تلفن",
      render: (v) => toPersianDigits(v),
    },
    {
      key: "email",
      dataIndex: "email",
      title: "ایمیل",
      render: (v: string | null) => (v ? v : "-"),
    },
    {
      key: "position",
      dataIndex: "position",
      title: "نقش",
      render: (v: JobPosition) => JobPositionLabels[v],
    },
    {
      key: "isPrimaryForSoftware",
      dataIndex: "isPrimaryForSoftware",
      title: "راهبر سیستم",
      render: (v: boolean) => (
        <div className="flex justify-center">
          <BadgeUI
            label={v ? "بله" : "خیر"}
            varriant={v ? "success" : "error"}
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
        selectedRow={selectedCustomerContact}
        data={customerContactsList ?? ([] as any)}
        // pageNumber={customerContactsList?.pagination.pageNumber}
        // totalPages={customerContactsList?.pagination.totalPages}
        // totalCount={customerContactsList?.pagination.totalCount}
        // pageSize={customerContactsList?.pagination.pageSize}
        // onClick={setSelectedCustomerContact}
        // onPaginationLoad={(pn, ps) => {
        //   setPageNumber(pn + 1);
        //   setPageSize(ps);
        // }}
      />
    </div>
  );
};
