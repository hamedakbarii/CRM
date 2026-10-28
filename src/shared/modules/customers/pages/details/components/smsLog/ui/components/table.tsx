/* eslint-disable react-hooks/purity */
import MuiTable, { IColumn } from "@/shared/ui/table/muiTable";
import { useSmsLogCtx } from "../context/hooks";
import { useEffect } from "react";

export default function Table({
  customer,
}: {
  customer: { id: number; name: string };
}) {
  const {
    states: { smsLogList },
    handlers: { getSmsLogList },
  } = useSmsLogCtx();

  useEffect(() => {
    getSmsLogList(customer.id);
  }, [customer.id]);

  const columns: IColumn<any>[] = [
    {
      key: "customerName",
      dataIndex: "customerName",
      title: "نام مشتری",
      width: 60,
    },
    {
      key: "productName",
      dataIndex: "productName",
      title: "نام محصول",
      width: 60,
    },
    {
      key: "phoneNumber",
      dataIndex: "phoneNumber",
      title: "تلفن",
      width: 60,
    },
    {
      key: "message",
      dataIndex: "message",
      title: "پیام",
      width: 60,
    },
    {
      key: "description",
      dataIndex: "description",
      title: "توضیحات",
      width: 60,
    },
    {
      key: "createdOn",
      dataIndex: "createdOn",
      title: "تاریخ ایجاد",
      width: 60,
    },
  ];

  return (
    <div>
      <MuiTable
        columns={columns || []}
        data={smsLogList || []}
        rowKey={"createdOn"}
      />
    </div>
  );
}
