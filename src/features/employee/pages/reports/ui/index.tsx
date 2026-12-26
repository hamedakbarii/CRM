import { ReactNode, useCallback, useEffect, useState } from "react";
import { Grid, Stack } from "@mui/material";

import { useTabCtx } from "@/app/providers/tabProvider/hooks";
import Container from "@/shared/modules/container";
import { useAbortableCall } from "@/shared/hooks/useAbortableCall";
import { toPersianDigits } from "@/shared/lib/helper/dateTimeHelper";
import { cn } from "@/shared/lib";
import { ICONS } from "@/shared/constants/icons";
import { ButtonUI } from "@/shared/ui/buttonUI";
import { SidebarToggleButton } from "@/shared/ui/sidebarToggleButton";
import { SidebarFilterContainer } from "@/shared/ui/filterSidebarContainer";
import TablePaginationUI from "@/shared/ui/table/pagination/tablePaginationUI";

import { getAdminDailyReports, getDailyReports } from "../services";
import { AddDailyReportModal } from "./components/addDailyReportModal";
import { Actions } from "./components/actions";
import { DailyReportCard } from "./components/dailyReportCard";
import { EmployeeReportSidebar } from "./components/sidebar";
import {
  buildDailyReportParams,
  countDailyReportFilters,
  createEmptyDailyReportFilters,
  normalizeDailyReportsResponse,
} from "./utils/employeeReportUtils";
import type {
  DailyReportListMode,
  IDailyReportFilters,
  IDailyReportPagination,
  IDailyReportsResult,
  IDailyReportSummary,
} from "./utils/employeeReportUtils";
import { getEnumLabel } from "./utils/reportUtils";
import { useReportEnumCatalog } from "./hooks/useReportEnumCatalog";

const DEFAULT_PAGE_SIZE = 10;

const INITIAL_PAGINATION: IDailyReportPagination = {
  pageNumber: 1,
  pageSize: DEFAULT_PAGE_SIZE,
  totalCount: 0,
  totalPages: 1,
};

interface ReportsPageProps {
  ownOnly?: boolean;
  canAdd?: boolean;
}

const ReportsPage = ({ ownOnly = false, canAdd = true }: ReportsPageProps) => {
  const {
    handlers: { onNavigate },
  } = useTabCtx();
  const catalog = useReportEnumCatalog({ includeStatuses: true });
  const mode: DailyReportListMode = ownOnly ? "employee" : "admin";

  const [draftFilters, setDraftFilters] = useState<IDailyReportFilters>(
    createEmptyDailyReportFilters,
  );
  const [appliedFilters, setAppliedFilters] = useState<IDailyReportFilters>(
    createEmptyDailyReportFilters,
  );
  const [filterResetKey, setFilterResetKey] = useState(0);
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  const [isMobile, setIsMobile] = useState(false);

  const [pageNumber, setPageNumber] = useState(1);
  const [pageSize, setPageSize] = useState(DEFAULT_PAGE_SIZE);
  const [reports, setReports] = useState<IDailyReportSummary[]>([]);
  const [pagination, setPagination] =
    useState<IDailyReportPagination>(INITIAL_PAGINATION);
  const [loadError, setLoadError] = useState(false);
  const [isAddOpen, setIsAddOpen] = useState(false);

  const fetchReports = useCallback(
    async (
      values: {
        filters: IDailyReportFilters;
        pageNumber: number;
        pageSize: number;
      },
      { signal }: { signal: AbortSignal },
    ) => {
      const params = buildDailyReportParams(
        values.filters,
        values.pageNumber,
        values.pageSize,
        mode,
      );

      const res = ownOnly
        ? await getDailyReports(params, { signal })
        : await getAdminDailyReports(params, { signal });

      return normalizeDailyReportsResponse(res, {
        pageNumber: values.pageNumber,
        pageSize: values.pageSize,
      });
    },
    [mode, ownOnly],
  );

  const onReportsLoaded = useCallback((result: IDailyReportsResult) => {
    setLoadError(false);
    setReports(result.list);
    setPagination(result.pagination);
  }, []);

  const onReportsError = useCallback((error: unknown) => {
    console.error("ERROR_IN_GET_DAILY_REPORTS", error);
    setLoadError(true);
  }, []);

  const onReportsLoad = useCallback((isPending: boolean) => {
    if (isPending) setLoadError(false);
  }, []);

  const { isPending: isLoading, onSubmit: loadReports } = useAbortableCall(
    fetchReports,
    onReportsLoaded,
    onReportsError,
    onReportsLoad,
  );

  useEffect(() => {
    const checkScreenSize = () => {
      const mobileView = window.innerWidth < 768;
      setIsMobile(mobileView);
      if (!mobileView) {
        setIsSidebarOpen(false);
      }
    };

    checkScreenSize();
    window.addEventListener("resize", checkScreenSize);
    return () => window.removeEventListener("resize", checkScreenSize);
  }, []);

  useEffect(() => {
    loadReports({ filters: appliedFilters, pageNumber, pageSize });
  }, [appliedFilters, pageNumber, pageSize, loadReports]);

  const toggleSidebar = () => setIsSidebarOpen((prev) => !prev);
  const closeSidebar = () => setIsSidebarOpen(false);

  const handleSearch = () => {
    setPageNumber(1);
    setAppliedFilters({
      ...draftFilters,
      dateRange: { ...draftFilters.dateRange },
    });
  };

  const handleResetFilters = () => {
    setDraftFilters(createEmptyDailyReportFilters());
    setAppliedFilters(createEmptyDailyReportFilters());
    setPageNumber(1);
    setFilterResetKey((prev) => prev + 1);
  };

  const handleRefresh = useCallback(() => {
    loadReports({ filters: appliedFilters, pageNumber, pageSize });
  }, [appliedFilters, pageNumber, pageSize, loadReports]);

  const handlePaginationLoad = useCallback(
    (pageZeroBased: number, nextPageSize: number) => {
      setPageNumber(pageZeroBased + 1);
      setPageSize(nextPageSize);
    },
    [],
  );

  const handleOpenAdd = useCallback(() => {
    if (!canAdd) return;
    setIsAddOpen(true);
  }, [canAdd]);
  const handleCloseAdd = useCallback(() => setIsAddOpen(false), []);

  const handleReportAdded = useCallback(() => {
    if (pageNumber === 1) {
      loadReports({ filters: appliedFilters, pageNumber, pageSize });
    } else {
      setPageNumber(1);
    }
  }, [pageNumber, appliedFilters, pageSize, loadReports]);

  const handleOpenReport = useCallback(
    (report: IDailyReportSummary) => {
      if (report.id === undefined || report.id === null) return;
      const statusLabel = getEnumLabel(
        report.reportStatus,
        report.reportStatusLabel,
        catalog.reportStatuses,
      );
      const params = new URLSearchParams();
      if (report.employeeName) params.set("employeeName", report.employeeName);
      if (statusLabel && statusLabel !== "-") params.set("status", statusLabel);
      const query = params.toString();

      onNavigate({
        title: `جزئیات گزارش${
          report.employeeName ? ` - ${report.employeeName}` : ""
        }`,
        path: `/reports/${report.id}${query ? `?${query}` : ""}`,
      });
    },
    [onNavigate, catalog.reportStatuses],
  );

  const activeFilterCount = countDailyReportFilters(appliedFilters, mode);
  const hasReports = reports.length > 0;

  let content: ReactNode;

  if (isLoading && !hasReports) {
    content = (
      <div className="flex flex-1 flex-col items-center justify-center gap-2 rounded-xl border border-dashed border-slate-200 bg-slate-50/40 p-8 text-center">
        <ICONS.Loader className="size-6 animate-spin text-slate-500" />
        <p className="text-xs text-slate-500">در حال دریافت گزارش‌ها...</p>
      </div>
    );
  } else if (loadError && !hasReports) {
    content = (
      <div className="flex flex-1 flex-col items-center justify-center gap-3 rounded-xl border border-dashed border-rose-200 bg-rose-50/40 p-8 text-center">
        <span className="flex size-12 items-center justify-center rounded-2xl bg-rose-100 text-rose-500">
          <ICONS.ServerCrash className="size-6" />
        </span>
        <div>
          <p className="text-sm font-bold text-slate-700">
            دریافت گزارش‌ها ناموفق بود
          </p>
          <p className="mt-1 text-[11px] leading-5 text-slate-400">
            اتصال به سرور یا دسترسی شما به این بخش را بررسی کنید.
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
  } else if (!hasReports) {
    content = (
      <div className="flex flex-1 flex-col items-center justify-center gap-3 rounded-xl border border-dashed border-slate-200 bg-slate-50/40 p-8 text-center">
        <span className="flex size-12 items-center justify-center rounded-2xl bg-primary/10 text-primary-dark">
          <ICONS.History className="size-6" />
        </span>
        <div>
          <p className="text-sm font-bold text-slate-700">
            {activeFilterCount > 0
              ? "گزارشی با این فیلترها پیدا نشد"
              : "هنوز گزارش روزانه‌ای ثبت نشده است"}
          </p>
          <p className="mt-1 text-[11px] leading-5 text-slate-400">
            {activeFilterCount > 0
              ? "فیلترها را تغییر دهید یا فیلترها را حذف کنید."
              : "پس از ثبت فعالیت‌ها، گزارش روزانه در این بخش نمایش داده می‌شود."}
          </p>
        </div>
        {activeFilterCount > 0 ? (
          <ButtonUI
            type="button"
            variant="outlined"
            color="inherit"
            onClick={handleResetFilters}
            startIcon={<ICONS.Close className="size-4" />}
            className="!text-xs"
          >
            حذف فیلترها
          </ButtonUI>
        ) : null}
      </div>
    );
  } else {
    content = (
      <div className="flex flex-1 flex-col gap-3 overflow-y-auto p-1">
        {reports.map((report) => (
          <DailyReportCard
            key={report.key}
            report={report}
            statusLabel={getEnumLabel(
              report.reportStatus,
              report.reportStatusLabel,
              catalog.reportStatuses,
            )}
            onClick={() => handleOpenReport(report)}
          />
        ))}
      </div>
    );
  }

  return (
    <Container className="h-screen overflow-auto">
      <Grid
        container
        spacing={2}
        className="min-h-[calc(100vh-180px)] relative"
      >
        <SidebarFilterContainer
          isOpen={isSidebarOpen}
          isMobile={isMobile}
          onClose={closeSidebar}
        >
          <EmployeeReportSidebar
            filters={draftFilters}
            statusOptions={catalog.reportStatuses}
            disabled={isLoading}
            resetKey={filterResetKey}
            showEmployeeFilter={mode === "admin"}
            showStatusFilter={mode === "employee"}
            onChange={setDraftFilters}
            onSearch={handleSearch}
            onReset={handleResetFilters}
          />
        </SidebarFilterContainer>

        <Grid
          size={12}
          className={cn(
            "flex flex-col !space-y-2 transition-all duration-300",
            isSidebarOpen && isMobile ? "pointer-events-none opacity-50" : "",
          )}
        >
          <Stack className="!flex !flex-row items-center justify-between pl-2">
            <div className="flex items-center justify-center gap-2">
              <SidebarToggleButton onClick={toggleSidebar} />
              <Actions
                isLoading={isLoading}
                onAdd={canAdd ? handleOpenAdd : undefined}
                onRefresh={handleRefresh}
              />
            </div>
          </Stack>

          <section className="flex min-h-0 flex-1 flex-col gap-2 overflow-hidden rounded-lg bg-white p-2 shadow-sm">
            <div className="flex shrink-0 flex-wrap items-center justify-between gap-2 px-1">
              {activeFilterCount > 0 && (
                <span className="text-[10px] text-slate-400">
                  {`${toPersianDigits(activeFilterCount)} فیلتر فعال`}
                </span>
              )}
            </div>

            <div className="relative flex min-h-0 flex-1 flex-col gap-2">
              {content}
            </div>

            {hasReports && (
              <div className="shrink-0 rounded-lg border border-slate-200 bg-white">
                <TablePaginationUI
                  totalCount={pagination.totalCount}
                  page={Math.max(0, pageNumber - 1)}
                  rowsPerPage={pageSize}
                  rowsPerPageOptions={[10, 20, 50]}
                  onPageChange={handlePaginationLoad}
                  className="!text-xs"
                />
              </div>
            )}
          </section>
        </Grid>
      </Grid>

      {isAddOpen && canAdd && (
        <AddDailyReportModal
          onClose={handleCloseAdd}
          onAdded={handleReportAdded}
        />
      )}
    </Container>
  );
};

export default ReportsPage;
