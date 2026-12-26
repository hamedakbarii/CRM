import { ReactNode, useCallback, useEffect, useState } from "react";
import {
  useLocation,
  // useNavigate,
  useParams,
  useSearchParams,
} from "react-router-dom";

import Container from "@/shared/modules/container";
import { useAbortableCall } from "@/shared/hooks/useAbortableCall";
import { ICONS } from "@/shared/constants/icons";
import { ButtonUI } from "@/shared/ui/buttonUI";

import { getDailyReportDetails } from "../../../../services";
// import { Actions } from "../../../components/actions";
import { EmployeeReportDocument } from "../../../components/employeeReportDocument";
import { useReportEnumCatalog } from "../../../hooks/useReportEnumCatalog";
import { normalizeDailyReportDetail } from "../../../utils/employeeReportUtils";
import type { IDailyReportDetail } from "../../../utils/employeeReportUtils";

interface DetailLocationState {
  employeeName?: string;
  statusLabel?: string;
}

const DailyReportDetailsPage = () => {
  const { reportId } = useParams<{ reportId: string }>();
  // const navigate = useNavigate();
  const location = useLocation();
  const [searchParams] = useSearchParams();
  const locationState = (location.state as DetailLocationState | null) ?? null;
  const employeeName =
    searchParams.get("employeeName") ?? locationState?.employeeName;
  const statusLabel = searchParams.get("status") ?? locationState?.statusLabel;
  const catalog = useReportEnumCatalog();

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
    content = (
      <div className="flex-1 overflow-y-auto p-1">
        <EmployeeReportDocument
          report={detail}
          catalog={catalog}
          employeeName={employeeName ?? undefined}
          statusLabel={statusLabel ?? undefined}
        />
      </div>
    );
  }

  return (
    <Container className="h-screen overflow-auto">
      <div className="flex min-h-[calc(100vh-180px)] flex-col gap-2">
        {/* <div className="flex items-center justify-between rounded-lg bg-white p-2 shadow-sm">
          <ButtonUI
            type="button"
            variant="outlined"
            color="inherit"
            onClick={() => navigate("/reports")}
            startIcon={<ICONS.ArrowRight className="size-4" />}
            className="!text-xs"
          >
            بازگشت به گزارشات
          </ButtonUI>
          <Actions isLoading={isLoading} onRefresh={handleRefresh} />
        </div> */}

        <div className="relative flex min-h-0 flex-1 flex-col gap-2 p-1">
          {content}
        </div>
      </div>
    </Container>
  );
};

export default DailyReportDetailsPage;
