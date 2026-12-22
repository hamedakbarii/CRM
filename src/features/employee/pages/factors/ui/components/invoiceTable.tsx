"use client";

import MuiTable, { IColumn } from "@/shared/ui/table/muiTable";
import { useCallback, useEffect, useState } from "react";
import { MenuItem } from "@mui/material";

import { useAbortableCall } from "@/shared/hooks/useAbortableCall";
import { SelectFieldUI } from "@/shared/ui/selectFieldUI";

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

const extractFactorsList = (response: any): Factor[] => {
  const result = response?.data;

  if (Array.isArray(result)) return result;
  if (Array.isArray(result?.list)) return result.list;
  if (Array.isArray(result?.value?.list)) return result.value.list;
  if (Array.isArray(result?.data?.list)) return result.data.list;
  if (Array.isArray(result?.value)) return result.value;
  if (Array.isArray(result?.data)) return result.data;

  return [];
};

export default function InvoiceTable() {
  const [data, setData] = useState<Factor[]>([]);
  const [isPayed, setIsPayed] = useState(false);

  const fetchFactors = useCallback(
    async (
      values: { isPayed: boolean },
      { signal }: { signal: AbortSignal },
    ) => getFactorsList({ IsPayed: values.isPayed }, { signal }),
    [],
  );

  const onFactorsLoaded = useCallback((response: any) => {
    setData(extractFactorsList(response));
  }, []);

  const onFactorsError = useCallback((error: unknown) => {
    console.error("Error fetching factors:", error);
    setData([]);
  }, []);

  const { isPending: isLoading, onSubmit: loadFactors } = useAbortableCall(
    fetchFactors,
    onFactorsLoaded,
    onFactorsError,
  );

  useEffect(() => {
    loadFactors({ isPayed });
  }, [isPayed, loadFactors]);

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
    <div className="flex h-full w-full flex-col gap-3 p-4">
      <div className="flex flex-wrap items-center gap-3">
        <div className="w-52">
          <SelectFieldUI
            label="وضعیت پرداخت"
            value={String(isPayed)}
            disabled={isLoading}
            onChange={(e) => setIsPayed(e.target.value === "true")}
          >
            <MenuItem value="false">پرداخت‌نشده</MenuItem>
            <MenuItem value="true">پرداخت‌شده</MenuItem>
          </SelectFieldUI>
        </div>
      </div>

      <div className="min-h-0 flex-1">
        <MuiTable loading={isLoading} rowKey="id" columns={columns} data={data} />
      </div>
    </div>
  );
}
