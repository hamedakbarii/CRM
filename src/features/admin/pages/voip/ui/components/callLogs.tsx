import MuiTable, { IColumn } from "@/shared/ui/table/muiTable";
import { useEffect, useState } from "react";

import { getCallLogs } from "../../services";

type CallLog = {
  id: number;
  tenantName: string;
  originCaller: string;
  destinationCaller: string;
  callerIdName: string;
  createDate: string;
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

  const [filters, setFilters] = useState({
    originCaller: "",
    destinationCaller: "",
    callerIdName: "",
    fromDate: "",
    toDate: "",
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
        // تبدیل تاریخ به فرمت خوانا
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
        params.FromDate = new Date(filters.fromDate).toISOString();
      if (filters.toDate)
        params.ToDate = new Date(filters.toDate).toISOString();

      const res = await getCallLogs(params); // فرض بر این است که params به عنوان Query پاس می‌شود

      if (res.isSuccess && res.value) {
        setCallLogs(res.value.list || []);
        setPagination({
          totalCount: res.value.pagination?.totalCount || 0,
          totalPages: res.value.pagination?.totalPages || 1,
          pageNumber: page,
          pageSize: size,
        });
      }
    } catch (error) {
      console.error("Error fetching call logs:", error);
    } finally {
      setLoadingCallLogs(false);
    }
  };

  useEffect(() => {
    if (activeTab === "logs") {
      fetchCallLogs(1, pagination.pageSize);
    }
  }, [activeTab]);

  return (
    <div>
      <div className="bg-gray-50 p-4 rounded-xl border border-gray-200 mb-6">
        <h3 className="text-sm font-bold text-gray-700 mb-3">فیلتر گزارش‌ها</h3>
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          <div>
            <label className="block text-xs font-medium text-gray-600 mb-1">
              شماره تماس‌گیرنده
            </label>
            <input
              type="text"
              value={filters.originCaller}
              onChange={(e) =>
                setFilters({ ...filters, originCaller: e.target.value })
              }
              className="w-full border-gray-300 rounded-lg text-sm p-2 border focus:ring-blue-500"
              placeholder="مثلاً 0912..."
              dir="ltr"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-gray-600 mb-1">
              شماره مقصد
            </label>
            <input
              type="text"
              value={filters.destinationCaller}
              onChange={(e) =>
                setFilters({
                  ...filters,
                  destinationCaller: e.target.value,
                })
              }
              className="w-full border-gray-300 rounded-lg text-sm p-2 border focus:ring-blue-500"
              placeholder="مثلاً 021..."
              dir="ltr"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-gray-600 mb-1">
              نام تماس‌گیرنده
            </label>
            <input
              type="text"
              value={filters.callerIdName}
              onChange={(e) =>
                setFilters({ ...filters, callerIdName: e.target.value })
              }
              className="w-full border-gray-300 rounded-lg text-sm p-2 border focus:ring-blue-500"
              placeholder="نام شخص..."
            />
          </div>
          <div className="flex items-end gap-2">
            <div className="flex-1">
              <label className="block text-xs font-medium text-gray-600 mb-1">
                از تاریخ
              </label>
              <input
                type="date"
                value={filters.fromDate}
                onChange={(e) =>
                  setFilters({ ...filters, fromDate: e.target.value })
                }
                className="w-full border-gray-300 rounded-lg text-sm p-2 border focus:ring-blue-500"
              />
            </div>
            <div className="flex-1">
              <label className="block text-xs font-medium text-gray-600 mb-1">
                تا تاریخ
              </label>
              <input
                type="date"
                value={filters.toDate}
                onChange={(e) =>
                  setFilters({ ...filters, toDate: e.target.value })
                }
                className="w-full border-gray-300 rounded-lg text-sm p-2 border focus:ring-blue-500"
              />
            </div>
          </div>
        </div>
        <div className="mt-4 flex justify-end">
          <button
            onClick={handleSearch}
            className="bg-gray-800 hover:bg-gray-900 text-white py-2 px-6 rounded-lg text-sm font-medium transition-colors"
          >
            اعمال فیلتر
          </button>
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
