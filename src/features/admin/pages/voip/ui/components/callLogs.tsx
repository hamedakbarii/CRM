import { useEffect, useState } from "react";
import MuiTable, { IColumn } from "@/shared/ui/table/muiTable";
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

  const handlePageChange = (page: number, size: number) => {
    fetchCallLogs(page, size);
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
      const params: any = {
        PageNumber: page,
        PageSize: size,
      };

      const res = await getCallLogs(params);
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
    <div className="relative h-full w-full border border-gray-100 rounded-xl overflow-hidden bg-white">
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
  );
}
