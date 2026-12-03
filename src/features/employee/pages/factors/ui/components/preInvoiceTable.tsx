/* eslint-disable react-hooks/set-state-in-effect */
"use client";

import MuiTable, { IColumn } from "@/shared/ui/table/muiTable";
import { useEffect, useState } from "react";
import { getPreFactorsList } from "../../services";
import { toPersianDigits } from "@/shared/lib/helper/dateTimeHelper";

interface PreFactor {
  id: number;
  patientId: number;
  doctorId: number;
  saleDate: string;
  description: string;
  factorSum: number;
  balance: number;
  insuranceName: string | null;
  isDebtor: boolean;
  sentToTaxService: boolean;
  taxServiceApproved: boolean;
}

export default function PreInvoiceTable() {
  const [data, setData] = useState<PreFactor[]>([]);
  const [isLoading, setIsLoading] = useState(false);

  const fetchData = async () => {
    try {
      setIsLoading(true);

      const response = await getPreFactorsList();

      const result = response?.data;

      setData(Array.isArray(result) ? result : (result?.list ?? []));
    } catch (error) {
      console.error("Error fetching pre-invoices:", error);
      setData([]);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  const formatPrice = (value: number) => {
    return `${(value ?? 0).toLocaleString("fa-IR")} ریال`;
  };

  const formatDate = (value: string) => {
    if (!value) return "-";

    return new Date(value).toLocaleDateString("fa-IR");
  };

  const columns: IColumn<PreFactor>[] = [
    {
      key: "id",
      dataIndex: "id",
      title: "شماره پیش‌فاکتور",
      width: 130,
      render: (v) => (v ? toPersianDigits(v) : "-"),
    },
    {
      key: "saleDate",
      dataIndex: "saleDate",
      title: "تاریخ صدور",
      width: 130,
      render: (value: string) => formatDate(value),
    },
    // {
    //   key: "patientId",
    //   dataIndex: "patientId",
    //   title: "شناسه بیمار",
    //   width: 110,
    // },
    // {
    //   key: "doctorId",
    //   dataIndex: "doctorId",
    //   title: "شناسه پزشک",
    //   width: 110,
    // },
    {
      key: "description",
      dataIndex: "description",
      title: "شرح پیش‌فاکتور",
      width: 280,
    },
    {
      key: "factorSum",
      dataIndex: "factorSum",
      title: "مبلغ کل",
      width: 150,
      render: (value: number) => formatPrice(value),
    },
    // {
    //   key: "balance",
    //   dataIndex: "balance",
    //   title: "مانده حساب",
    //   width: 150,
    //   render: (value: number) => formatPrice(value),
    // },
    // {
    //   key: "isDebtor",
    //   dataIndex: "isDebtor",
    //   title: "وضعیت پرداخت",
    //   width: 120,
    //   render: (value: boolean) => (
    //     <span
    //       className={
    //         value ? "text-red-600 font-medium" : "text-green-600 font-medium"
    //       }
    //     >
    //       {value ? "بدهکار" : "تسویه شده"}
    //     </span>
    //   ),
    // },
    // {
    //   key: "insuranceName",
    //   dataIndex: "insuranceName",
    //   title: "بیمه",
    //   width: 120,
    //   render: (value: string | null) => value || "-",
    // },
    {
      key: "sentToTaxService",
      dataIndex: "sentToTaxService",
      title: "ارسال به سامانه مالیاتی",
      width: 160,
      render: (value: boolean) => (
        <span className={value ? "text-green-600" : "text-gray-500"}>
          {value ? "ارسال شده" : "ارسال نشده"}
        </span>
      ),
    },
  ];

  return (
    <div className="h-full w-full">
      <MuiTable loading={isLoading} rowKey="id" columns={columns} data={data} />
    </div>
  );
}
