import { ReactNode, useCallback, useEffect, useState } from "react";
import { useLocation, useParams, useSearchParams } from "react-router-dom";

import Container from "@/shared/modules/container";
import { useAbortableCall } from "@/shared/hooks/useAbortableCall";
import { ICONS } from "@/shared/constants/icons";
import { ButtonUI } from "@/shared/ui/buttonUI";

import { getDailyReportDetails } from "../../../../services";
import { EmployeeReportDocument } from "../../../components/employeeReportDocument";
import { ChangeReportStatusModal } from "../../../components/changeReportStatusModal";
import { useReportEnumCatalog } from "../../../hooks/useReportEnumCatalog";
import { normalizeDailyReportDetail } from "../../../utils/employeeReportUtils";
import type { IDailyReportDetail } from "../../../utils/employeeReportUtils";
import type { IDailyReportSummary } from "../../../utils/employeeReportUtils";

interface DetailLocationState {
  employeeName?: string;
  statusLabel?: string;
}

interface DailyReportDetailsPageProps {
  isAdmin?: boolean;
}

const DailyReportDetailsPage = ({
  isAdmin = false,
}: DailyReportDetailsPageProps) => {
  const { reportId } = useParams<{ reportId: string }>();
  const location = useLocation();
  const [searchParams] = useSearchParams();
  const locationState = (location.state as DetailLocationState | null) ?? null;
  const employeeName =
    searchParams.get("employeeName") ?? locationState?.employeeName;
  const [statusLabel, setStatusLabel] = useState(
    () =>
      searchParams.get("status") ??
      locationState?.statusLabel ??
      "",
  );
  const [statusValue, setStatusValue] = useState(
    () => searchParams.get("statusValue") ?? "",
  );
  const [isStatusModalOpen, setIsStatusModalOpen] = useState(false);
  const catalog = useReportEnumCatalog({ includeStatuses: isAdmin });

  const [detail, setDetail] = useState<IDailyReportDetail | null>(null);
  const [loadError, setLoadError] = useState(false);

  const fetchDetail = useCallback(
    async (
      values: { reportId: string },
      { signal }: { signal: AbortSignal },
    ) => {
      const res = await getDailyReportDetails(values.reportId, { signal });
      return normalizeDailyReportDetail(res);
    },
    [],
  );

  const onDetailLoaded = useCallback((result: IDailyReportDetail) => {
    setLoadError(false);
    setDetail(result);
  }, []);

  const onDetailError = useCallback((error: unknown) => {
    console.error("ERROR_IN_GET_DAILY_REPORT_DETAILS", error);
    setLoadError(true);
  }, []);

  const onDetailLoad = useCallback((isPending: boolean) => {
    if (isPending) setLoadError(false);
  }, []);

  const { isPending: isLoading, onSubmit: loadDetail } = useAbortableCall(
    fetchDetail,
    onDetailLoaded,
    onDetailError,
    onDetailLoad,
  );

  useEffect(() => {
    if (!reportId) return;
    loadDetail({ reportId });
  }, [reportId, loadDetail]);

  const handleRefresh = useCallback(() => {
    if (!reportId) return;
    loadDetail({ reportId });
  }, [reportId, loadDetail]);

  let content: ReactNode;

  if (isLoading && !detail) {
    content = (
      <div className="flex flex-1 flex-col items-center justify-center gap-2 rounded-xl border border-dashed border-slate-200 bg-slate-50/40 p-8 text-center">
        <ICONS.Loader className="size-6 animate-spin text-slate-500" />
        <p className="text-xs text-slate-500">در حال دریافت جزئیات گزارش...</p>
      </div>
    );
  } else if (loadError && !detail) {
    content = (
      <div className="flex flex-1 flex-col items-center justify-center gap-3 rounded-xl border border-dashed border-rose-200 bg-rose-50/40 p-8 text-center">
        <span className="flex size-12 items-center justify-center rounded-2xl bg-rose-100 text-rose-500">
          <ICONS.ServerCrash className="size-6" />
        </span>
        <div>
          <p className="text-sm font-bold text-slate-700">
            دریافت جزئیات گزارش ناموفق بود
          </p>
          <p className="mt-1 text-[11px] leading-5 text-slate-400">
            اتصال به سرور یا شناسه گزارش را بررسی کنید.
          </p>
        </div>
        <ButtonUI
          type="button"
          disabled={isLoading}
          onClick={handleRefresh}
          startIcon={<ICONS.Refresh className="size-4" />}
          className="!text-xs"
        >
          تلاش دوباره
        </ButtonUI>
      </div>
    );
  } else if (!detail) {
    content = (
      <div className="flex flex-1 flex-col items-center justify-center gap-3 rounded-xl border border-dashed border-slate-200 bg-slate-50/40 p-8 text-center">
        <span className="flex size-12 items-center justify-center rounded-2xl bg-primary/10 text-primary-dark">
          <ICONS.History className="size-6" />
        </span>
        <p className="text-sm font-bold text-slate-700">
          گزارشی برای نمایش وجود ندارد
        </p>
      </div>
    );
  } else {
    const statusReport: IDailyReportSummary = {
      key: String(reportId),
      id: reportId,
      reportStatus: statusValue,
      reportStatusLabel: statusLabel,
      backupReportCount: 0,
      taskReportCount: 0,
    };

    content = (
      <div className="flex-1 overflow-y-auto p-1">
        <EmployeeReportDocument
          report={detail}
          catalog={catalog}
          employeeName={employeeName ?? undefined}
          statusLabel={statusLabel || undefined}
          canChangeStatus={isAdmin}
          onChangeStatus={() => setIsStatusModalOpen(true)}
        />
        {isAdmin && isStatusModalOpen && (
          <ChangeReportStatusModal
            report={statusReport}
            statusOptions={catalog.reportStatuses}
            isAdmin
            onClose={() => setIsStatusModalOpen(false)}
            onSuccess={(reportStatus) => {
              const nextStatus = String(reportStatus);
              setStatusValue(nextStatus);
              setStatusLabel(
                catalog.reportStatuses.find(
                  (option) => String(option.value) === nextStatus,
                )?.label ?? statusLabel,
              );
              handleRefresh();
            }}
          />
        )}
      </div>
    );
  }

  return (
    <Container className="h-full overflow-hidden">
      <div className="flex h-full min-h-0 flex-col gap-2">
        <div className="relative flex min-h-0 flex-1 flex-col gap-2 p-1">
          {content}
        </div>
      </div>
    </Container>
  );
};

export default DailyReportDetailsPage;
