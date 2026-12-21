import { ReactNode, useCallback, useEffect, useState } from "react";

import Container from "@/shared/modules/container";
import { useAbortableCall } from "@/shared/hooks/useAbortableCall";
import { toPersianDigits } from "@/shared/lib/helper/dateTimeHelper";
import { cn } from "@/shared/lib";
import { ICONS } from "@/shared/constants/icons";
import { ButtonUI } from "@/shared/ui/buttonUI";

import { getBackupReports } from "../services";
import { AddBackupReportModal } from "./components/addBackupReportModal";
import { BackupReportDetailsModal } from "./components/backupReportDetailsModal";
import { BackupReportFilters } from "./components/backupReportFilters";
import { BackupReportsTable } from "./components/backupReportsTable";
import {
  buildBackupReportParams,
  countActiveFilters,
  createEmptyReportFilters,
  EMPTY_REPORT_ENUM_CATALOG,
  mergeReportEnumCatalog,
  normalizeReportsResponse,
} from "./utils/reportUtils";
import type {
  IBackupReportNormalized,
  IBackupReportPagination,
  IBackupReportsResult,
  IReportEnumCatalog,
  IReportFilters,
} from "./utils/reportUtils";

const DEFAULT_PAGE_SIZE = 10;

const INITIAL_PAGINATION: IBackupReportPagination = {
  pageNumber: 1,
  pageSize: DEFAULT_PAGE_SIZE,
  totalCount: 0,
  totalPages: 1,
};

const ReportsPage = () => {
  const [draftFilters, setDraftFilters] = useState<IReportFilters>(
    createEmptyReportFilters,
  );
  const [appliedFilters, setAppliedFilters] = useState<IReportFilters>(
    createEmptyReportFilters,
  );
  const [filterResetKey, setFilterResetKey] = useState(0);
  const [isFiltersOpen, setIsFiltersOpen] = useState(true);

  const [pageNumber, setPageNumber] = useState(1);
  const [pageSize, setPageSize] = useState(DEFAULT_PAGE_SIZE);
  const [reports, setReports] = useState<IBackupReportNormalized[]>([]);
  const [pagination, setPagination] =
    useState<IBackupReportPagination>(INITIAL_PAGINATION);
  const [enumCatalog, setEnumCatalog] = useState<IReportEnumCatalog>(
    EMPTY_REPORT_ENUM_CATALOG,
  );
  const [loadError, setLoadError] = useState(false);

  const [selectedReport, setSelectedReport] =
    useState<IBackupReportNormalized | null>(null);
  const [isAddOpen, setIsAddOpen] = useState(false);

  const fetchReports = useCallback(
    async (
      values: {
        filters: IReportFilters;
        pageNumber: number;
        pageSize: number;
      },
      { signal }: { signal: AbortSignal },
    ) => {
      const params = buildBackupReportParams(
        values.filters,
        values.pageNumber,
        values.pageSize,
      );
      const res = await getBackupReports(params, { signal });

      return normalizeReportsResponse(res?.data, {
        pageNumber: values.pageNumber,
        pageSize: values.pageSize,
      });
    },
    [],
  );

  const onReportsLoaded = useCallback((result: IBackupReportsResult) => {
    setLoadError(false);
    setReports(result.list);
    setPagination(result.pagination);
    setEnumCatalog((prev) => mergeReportEnumCatalog(prev, result.list));
  }, []);

  const onReportsError = useCallback((error: unknown) => {
    console.error("ERROR_IN_GET_BACKUP_REPORTS", error);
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
    loadReports({ filters: appliedFilters, pageNumber, pageSize });
  }, [appliedFilters, pageNumber, pageSize, loadReports]);

  const handleSearch = () => {
    setPageNumber(1);
    setAppliedFilters({
      ...draftFilters,
      dateRange: { ...draftFilters.dateRange },
    });
  };

  const handleResetFilters = () => {
    setDraftFilters(createEmptyReportFilters());
    setAppliedFilters(createEmptyReportFilters());
    setPageNumber(1);
    setFilterResetKey((prev) => prev + 1);
  };

  const handleRefresh = () => {
    loadReports({ filters: appliedFilters, pageNumber, pageSize });
  };

  const handlePaginationLoad = useCallback(
    (pageZeroBased: number, nextPageSize: number) => {
      setPageNumber(pageZeroBased + 1);
      setPageSize(nextPageSize);
    },
    [],
  );

  const handleRowClick = useCallback((report: IBackupReportNormalized) => {
    setSelectedReport(report);
  }, []);

  const handleCloseDetail = useCallback(() => {
    setSelectedReport(null);
  }, []);

  const handleDetailLoaded = useCallback(
    (report: IBackupReportNormalized) => {
      setEnumCatalog((prev) => mergeReportEnumCatalog(prev, [report]));
    },
    [],
  );

  const handleOpenAdd = useCallback(() => setIsAddOpen(true), []);
  const handleCloseAdd = useCallback(() => setIsAddOpen(false), []);

  const handleReportAdded = useCallback(() => {
    if (pageNumber === 1) {
      loadReports({ filters: appliedFilters, pageNumber, pageSize });
    } else {
      setPageNumber(1);
    }
  }, [pageNumber, appliedFilters, pageSize, loadReports]);

  const activeFilterCount = countActiveFilters(appliedFilters);
  const hasReports = reports.length > 0;

  let tableContent: ReactNode;

  if (isLoading && !hasReports) {
    tableContent = (
      <BackupReportsTable
        loading
        reports={[]}
        pagination={INITIAL_PAGINATION}
        catalog={enumCatalog}
        onRowClick={handleRowClick}
        onPaginationLoad={handlePaginationLoad}
      />
    );
  } else if (loadError && !hasReports) {
    tableContent = (
      <div className="flex h-full flex-col items-center justify-center gap-3 rounded-xl border border-dashed border-rose-200 bg-rose-50/40 p-8 text-center">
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
    tableContent = (
      <div className="flex h-full flex-col items-center justify-center gap-3 rounded-xl border border-dashed border-slate-200 bg-slate-50/40 p-8 text-center">
        <span className="flex size-12 items-center justify-center rounded-2xl bg-primary/10 text-primary-dark">
          <ICONS.History className="size-6" />
        </span>
        <div>
          <p className="text-sm font-bold text-slate-700">
            {activeFilterCount > 0
              ? "گزارشی با این فیلترها پیدا نشد"
              : "هنوز گزارش بک‌آپی ثبت نشده است"}
          </p>
          <p className="mt-1 text-[11px] leading-5 text-slate-400">
            {activeFilterCount > 0
              ? "فیلترها را تغییر دهید یا فیلترها را حذف کنید."
              : "اولین گزارش بک‌آپ را ثبت کنید تا در این صفحه نمایش داده شود."}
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
        ) : (
          <ButtonUI
            type="button"
            onClick={handleOpenAdd}
            startIcon={<ICONS.Add className="size-4" />}
            className="!text-xs"
          >
            ثبت گزارش بک‌آپ
          </ButtonUI>
        )}
      </div>
    );
  } else {
    tableContent = (
      <BackupReportsTable
        reports={reports}
        pagination={pagination}
        catalog={enumCatalog}
        loading={isLoading}
        selectedReport={selectedReport}
        onRowClick={handleRowClick}
        onPaginationLoad={handlePaginationLoad}
      />
    );
  }

  return (
    <Container className="h-full min-h-0 gap-3 overflow-y-auto !p-3">
      <header className="flex shrink-0 flex-wrap items-center justify-between gap-3 rounded-xl border border-slate-200 bg-white px-4 py-3 shadow-sm">
        <div className="flex items-center gap-3">
          <span className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-primary/10 text-primary-dark">
            <ICONS.History className="size-5" />
          </span>
          <div>
            <h1 className="text-base font-bold text-slate-800">
              گزارش بک‌آپ
            </h1>
            <p className="mt-0.5 text-[11px] text-slate-400">
              مشاهده، فیلتر و ثبت گزارش‌های پشتیبان‌گیری
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <ButtonUI
            type="button"
            variant="outlined"
            color="inherit"
            disabled={isLoading}
            onClick={handleRefresh}
            startIcon={
              <ICONS.Refresh
                className={cn("size-4", isLoading && "animate-spin")}
              />
            }
            className="!text-xs"
          >
            بروزرسانی
          </ButtonUI>

          <ButtonUI
            type="button"
            variant="outlined"
            color="primary"
            onClick={() => setIsFiltersOpen((prev) => !prev)}
            startIcon={<ICONS.Filter className="size-4" />}
            className="!text-xs"
          >
            {activeFilterCount > 0
              ? `فیلترها (${toPersianDigits(activeFilterCount)})`
              : "فیلترها"}
          </ButtonUI>

          <ButtonUI
            type="button"
            onClick={handleOpenAdd}
            startIcon={<ICONS.Add className="size-4" />}
            className="!text-xs"
          >
            ثبت گزارش بک‌آپ
          </ButtonUI>
        </div>
      </header>

      <section className="shrink-0 rounded-xl border border-slate-200 bg-white shadow-sm">
        <button
          type="button"
          onClick={() => setIsFiltersOpen((prev) => !prev)}
          className="flex w-full items-center justify-between gap-2 px-4 py-2.5 text-right"
        >
          <span className="flex items-center gap-2 text-xs font-bold text-slate-600">
            <ICONS.Filter className="size-4 text-primary-dark" />
            <span>فیلترهای گزارش</span>
            {activeFilterCount > 0 && (
              <span className="rounded-full bg-primary/10 px-2 py-0.5 text-[10px] font-medium text-primary-dark">
                {toPersianDigits(activeFilterCount)}
              </span>
            )}
          </span>
          {isFiltersOpen ? (
            <ICONS.ChevronUp className="size-4 text-slate-400" />
          ) : (
            <ICONS.ChevronDown className="size-4 text-slate-400" />
          )}
        </button>

        {isFiltersOpen && (
          <div className="border-t border-slate-100 px-4 py-3">
            <BackupReportFilters
              key={filterResetKey}
              filters={draftFilters}
              catalog={enumCatalog}
              disabled={isLoading}
              onChange={setDraftFilters}
              onSearch={handleSearch}
              onReset={handleResetFilters}
            />
          </div>
        )}
      </section>

      <section className="flex min-h-[420px] flex-1 flex-col gap-2 rounded-xl border border-slate-200 bg-white p-3 shadow-sm">
        <div className="flex shrink-0 flex-wrap items-center justify-between gap-2 px-1">
          <div className="flex items-center gap-2 text-xs font-bold text-slate-700">
            <ICONS.History className="size-4 text-primary-dark" />
            <span>لیست گزارش‌های بک‌آپ</span>
            {!isLoading && (
              <span className="rounded-full bg-primary/10 px-2 py-0.5 text-[10px] font-medium text-primary-dark">
                {`${toPersianDigits(pagination.totalCount)} گزارش`}
              </span>
            )}
          </div>
          {activeFilterCount > 0 && (
            <span className="text-[10px] text-slate-400">
              {`${toPersianDigits(activeFilterCount)} فیلتر فعال`}
            </span>
          )}
        </div>

        <div className="relative min-h-0 flex-1">{tableContent}</div>
      </section>

      {selectedReport && (
        <BackupReportDetailsModal
          key={
            selectedReport.id !== undefined
              ? String(selectedReport.id)
              : `${selectedReport.createDate}-${selectedReport.employeeName}`
          }
          report={selectedReport}
          catalog={enumCatalog}
          onClose={handleCloseDetail}
          onLoaded={handleDetailLoaded}
        />
      )}

      {isAddOpen && (
        <AddBackupReportModal
          catalog={enumCatalog}
          onClose={handleCloseAdd}
          onAdded={handleReportAdded}
        />
      )}
    </Container>
  );
};

export default ReportsPage;
