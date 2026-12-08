import { useEffect, useState } from "react";
import MuiTable, { IColumn } from "@/shared/ui/table/muiTable";
import { getCallLogs, type VoipCallLog } from "../../services";
import {
  toPersianDigits,
  ToShamsiDate,
} from "@/shared/lib/helper/dateTimeHelper";
import { ICONS } from "@/shared/constants/icons";

type CallLog = VoipCallLog;

/** نمایش فارسی نوع تماس بر اساس مقدار خام سرور */
const getCallTypeMeta = (value?: string | null) => {
  const normalized = String(value ?? "").toLowerCase();

  if (normalized.includes("out")) {
    return { label: "خروجی", className: "bg-sky-50 text-sky-600" };
  }

  if (normalized.includes("in")) {
    return { label: "ورودی", className: "bg-emerald-50 text-emerald-600" };
  }

  return null;
};

const formatCallDate = (value?: string | null) => {
  if (!value) return "-";

  const normalized = String(value).replace(/(\.\d{3})\d+/, "$1");
  const date = new Date(normalized);

  if (Number.isNaN(date.getTime())) return "-";

  return ToShamsiDate(date, "date-time");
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
      title: "نوع تماس",
      key: "callType",
      dataIndex: "callType",
      align: "center",
      render: (val) => {
        const meta = getCallTypeMeta(val);

        if (!meta) return <span>-</span>;

        return (
          <span
            className={`inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[11px] font-medium ${meta.className}`}
          >
            <ICONS.Call className="size-3.5" />
            {meta.label}
          </span>
        );
      },
    },
    {
      title: "شماره تماس‌گیرنده",
      key: "originCaller",
      dataIndex: "originCaller",
      align: "center",
      render: (val) => (
        <span dir="ltr">{val ? toPersianDigits(val) : "-"}</span>
      ),
    },
    {
      title: "شماره مقصد",
      key: "destinationCaller",
      dataIndex: "destinationCaller",
      align: "center",
      render: (val) => (
        <span dir="ltr">{val ? toPersianDigits(val) : "-"}</span>
      ),
    },
    // {
    //   title: "نام تماس‌گیرنده",
    //   key: "callerIdName",
    //   dataIndex: "callerIdName",
    //   align: "right",
    //   render: (val) => val || "ناشناس",
    // },

    {
      title: "علت",
      key: "cause",
      dataIndex: "cause",
      align: "center",
      render: (val) => <span dir="ltr">{val}</span>,
    },
    {
      title: "تاریخ شروع",
      key: "startAt",
      dataIndex: "startAt",
      align: "center",
      render: (val) => <span dir="ltr">{formatCallDate(val)}</span>,
    },
    {
      title: "تاریخ پایان",
      key: "endAt",
      dataIndex: "endAt",
      align: "center",
      render: (val) => <span dir="ltr">{formatCallDate(val)}</span>,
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
    <div className="relative h-full min-h-[400px] w-full border border-gray-100 rounded-xl overflow-hidden bg-white">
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
