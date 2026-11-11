/* eslint-disable react-hooks/set-state-in-effect */

"use client";

import MuiTable, { IColumn } from "@/shared/ui/table/muiTable";
import { useEffect, useState } from "react";
import { getFactorsList } from "../../services";

interface Factor {
  id: number;
  accountingPersonId: number | null;
  patientId: number;
  doctorId: number;
  secretaryId: number | null;
  assistantId: number | null;
  technicalAmount: number;
  saleDate: string;
  accountDocumentCreateDate: string | null;
  description: string;
  factorSum: number;
  accountDocumentAdded: boolean;
  insuranceId: number;
  supplementInsuranceId: number | null;
  customId: number;
  accountingPersonPhoneNumber: string | null;
  accountingPersonAddress: string | null;
  personFullName: string | null;
  accountDocumentId: number | null;
  insuranceName: string | null;
  supplementInsuranceName: string | null;
  balance: number;
  sentToTaxService: boolean;
  taxServiceApproved: boolean;
  taxServiceCode: string | null;
  isDebtor: boolean;
}

export default function InvoiceTable() {
  const [data, setData] = useState<Factor[]>([]);
  const [isLoading, setIsLoading] = useState(false);

  const fetchData = async () => {
    try {
      setIsLoading(true);

      const response = await getFactorsList();

      const result = response?.data;

      setData(Array.isArray(result) ? result : (result?.list ?? []));
    } catch (error) {
      console.error("Error fetching factors:", error);
      setData([]);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  // Format currency
  const formatPrice = (value: number) => {
    return `${value.toLocaleString("fa-IR")} ریال`;
  };

  // Format date
  const formatDate = (value: string) => {
    if (!value) return "-";

    return new Date(value).toLocaleDateString("fa-IR", {
      year: "numeric",
      month: "2-digit",
      day: "2-digit",
    });
  };

  const columns: IColumn<Factor>[] = [
    {
      key: "id",
      dataIndex: "id",
      title: "شماره فاکتور",
      width: 110,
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
      title: "شرح فاکتور",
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
    <div className="h-full w-full p-4">
      <MuiTable loading={isLoading} rowKey="id" columns={columns} data={data} />
    </div>
  );
}
