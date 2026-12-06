import { useEffect, useState } from "react";
import type { DayValue } from "@hassanmojab/react-modern-calendar-datepicker";

import MuiTable, { IColumn } from "@/shared/ui/table/muiTable";
import { TextFieldUI } from "@/shared/ui/textFieldUI";
import { DatePickerUI } from "@/shared/ui/datePicker";
import { ButtonUI } from "@/shared/ui/buttonUI";
import { dateObjectToISOString } from "@/shared/lib/helper/dateTimeHelper";

import { getCallLogs } from "../../services";

type CallLog = {
  id: number;
  tenantName: string;
  originCaller: string;
  destinationCaller: string;
  callerIdName: string;
  createDate: string;
};

type CallLogFilters = {
  originCaller: string;
  destinationCaller: string;
  callerIdName: string;
  fromDate: DayValue;
  toDate: DayValue;
};

export default function CallLogs({ activeTab }: { activeTab: any }) {
  const [callLogs, setCallLogs] = useState<CallLog[]>([]);
  const [loadingCallLogs, setLoadingCallLogs] = useState(false);
  const [pagination, setPagination] = useState({
    totalCount: 0,
    totalPages: 1,
    pageNumber: 1,
    pageSize: 10,
  });

  const [filters, setFilters] = useState<CallLogFilters>({
    originCaller: "",
    destinationCaller: "",
    callerIdName: "",
    fromDate: null,
    toDate: null,
  });

  const handlePageChange = (page: number, size: number) => {
    fetchCallLogs(page, size);
  };

  const handleSearch = () => {
    fetchCallLogs(1, pagination.pageSize);
  };

  const logColumns: IColumn<CallLog>[] = [
    {
      title: "شماره تماس‌گیرنده",
      key: "originCaller",
      dataIndex: "originCaller",
      align: "center",
      render: (val) => <span dir="ltr">{val || "-"}</span>,
    },
    {
      title: "شماره مقصد",
      key: "destinationCaller",
      dataIndex: "destinationCaller",
      align: "center",
      render: (val) => <span dir="ltr">{val || "-"}</span>,
    },
    {
      title: "نام تماس‌گیرنده",
      key: "callerIdName",
      dataIndex: "callerIdName",
      align: "right",
      render: (val) => val || "ناشناس",
    },
    {
      title: "تاریخ و زمان",
      key: "createDate",
      dataIndex: "createDate",
      align: "center",
      render: (val) => {
        if (!val) return "-";
        return new Date(val).toLocaleString("fa-IR");
      },
    },
  ];

  const fetchCallLogs = async (page = 1, size = pagination.pageSize) => {
    setLoadingCallLogs(true);
    try {
      // ساخت آبجکت پارامترها فقط با مقادیر پر شده
      const params: any = {
        PageNumber: page,
        PageSize: size,
      };
      if (filters.originCaller) params.OriginCaller = filters.originCaller;
      if (filters.destinationCaller)
        params.DestinationCaller = filters.destinationCaller;
      if (filters.callerIdName) params.CallerIdName = filters.callerIdName;
      if (filters.fromDate)
        params.FromDate = dateObjectToISOString(filters.fromDate);
      if (filters.toDate)
        params.ToDate = dateObjectToISOString(filters.toDate);

      const res = await getCallLogs(params);
      // پاسخ سرور: { statusCode, message, data: { list, pagination } }
      const value = res?.data;

      if (value) {
        setCallLogs(value.list ?? []);
        setPagination({
          totalCount: value.pagination?.totalCount ?? 0,
          totalPages: value.pagination?.totalPages ?? 1,
          pageNumber: value.pagination?.pageNumber ?? page,
          pageSize: value.pagination?.pageSize ?? size,
        });
      } else {
        setCallLogs([]);
      }
    } catch (error) {
      console.error("Error fetching call logs:", error);
      setCallLogs([]);
    } finally {
      setLoadingCallLogs(false);
    }
  };

  useEffect(() => {
    if (activeTab === "logs") {
      fetchCallLogs(1, pagination.pageSize);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [activeTab]);

  return (
    <div>
      <div className="bg-gray-50 p-4 rounded-xl border border-gray-200 mb-6">
        <h3 className="text-sm font-bold text-gray-700 mb-3">فیلتر گزارش‌ها</h3>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-4">
          <TextFieldUI
            label="شماره تماس‌گیرنده"
            value={filters.originCaller}
            onChange={(value) =>
              setFilters((prev) => ({ ...prev, originCaller: value }))
            }
            placeholder="مثلاً 0912..."
            dir="ltr"
          />

          <TextFieldUI
            label="شماره مقصد"
            value={filters.destinationCaller}
            onChange={(value) =>
              setFilters((prev) => ({ ...prev, destinationCaller: value }))
            }
            placeholder="مثلاً 021..."
            dir="ltr"
          />

          <TextFieldUI
            label="نام تماس‌گیرنده"
            value={filters.callerIdName}
            onChange={(value) =>
              setFilters((prev) => ({ ...prev, callerIdName: value }))
            }
            placeholder="نام شخص..."
          />

          <DatePickerUI
            fullWidth
            mode="single"
            label="از تاریخ"
            placeholder="از تاریخ"
            value={filters.fromDate}
            onChange={(value) =>
              setFilters((prev) => ({ ...prev, fromDate: value as DayValue }))
            }
          />

          <DatePickerUI
            fullWidth
            mode="single"
            label="تا تاریخ"
            placeholder="تا تاریخ"
            value={filters.toDate}
            onChange={(value) =>
              setFilters((prev) => ({ ...prev, toDate: value as DayValue }))
            }
          />
        </div>

        <div className="mt-4 flex justify-end">
          <ButtonUI type="button" onClick={handleSearch}>
            اعمال فیلتر
          </ButtonUI>
        </div>
      </div>

      <div className="relative h-[450px] w-full border border-gray-100 rounded-xl overflow-hidden bg-white">
        <MuiTable
          columns={logColumns}
          data={callLogs}
          rowKey="id"
          loading={loadingCallLogs}
          totalCount={pagination.totalCount}
          totalPages={pagination.totalPages}
          pageNumber={pagination.pageNumber}
          pageSize={pagination.pageSize}
          onPaginationLoad={handlePageChange}
          disableInternalScroll={false}
          boxProps={{ className: "h-full !border-0" }}
        />
      </div>
    </div>
  );
}
