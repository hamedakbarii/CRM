import { ReactNode, useCallback, useEffect, useState } from "react";
import { Grid, Stack } from "@mui/material";

import Container from "@/shared/modules/container";
import { useAbortableCall } from "@/shared/hooks/useAbortableCall";
import { toPersianDigits } from "@/shared/lib/helper/dateTimeHelper";
import { cn } from "@/shared/lib";
import { ICONS } from "@/shared/constants/icons";
import { ButtonUI } from "@/shared/ui/buttonUI";
import { useAppSelector } from "@/app/store/hooks/useAppSelector";
import { SidebarToggleButton } from "@/shared/ui/sidebarToggleButton";
import { SidebarFilterContainer } from "@/shared/ui/filterSidebarContainer";
import TablePaginationUI from "@/shared/ui/table/pagination/tablePaginationUI";

import {
  getBackupLocationTypeOptions,
  getBackupStatusTypeOptions,
  getBackupTypeOptions,
  getEmployeeReports,
} from "../services";
import { AddBackupReportModal } from "./components/addBackupReportModal";
import { Actions } from "./components/actions";
import { EmployeeReportDocument } from "./components/employeeReportDocument";
import { EmployeeReportSidebar } from "./components/sidebar";
import {
  buildEmployeeReportParams,
  countEmployeeReportFilters,
  createEmptyEmployeeReportFilters,
  normalizeEmployeeReportsResponse,
} from "./utils/employeeReportUtils";
import type {
  IEmployeeReportFilters,
  IEmployeeReportItem,
  IEmployeeReportPagination,
  IEmployeeReportsResult,
} from "./utils/employeeReportUtils";
import {
  EMPTY_REPORT_ENUM_CATALOG,
  type IEnumOption,
  type IReportEnumCatalog,
} from "./utils/reportUtils";

const DEFAULT_PAGE_SIZE = 10;

const INITIAL_PAGINATION: IEmployeeReportPagination = {
  pageNumber: 1,
  pageSize: DEFAULT_PAGE_SIZE,
  totalCount: 0,
  totalPages: 1,
};

interface ReportsPageProps {
  ownOnly?: boolean;
  canAdd?: boolean;
}

const toEnumOptions = (
  list: Array<{ key: number | string; label: string }> | null | undefined,
): IEnumOption[] =>
  Array.isArray(list)
    ? list.map((item) => ({ value: item.key, label: item.label }))
    : [];

const ReportsPage = ({ ownOnly = false, canAdd = true }: ReportsPageProps) => {
  const { userInfo } = useAppSelector((s) => s.user);
  const ownEmployeeId = ownOnly ? userInfo?.employeeId ?? null : null;

  const [draftFilters, setDraftFilters] = useState<IEmployeeReportFilters>(
    createEmptyEmployeeReportFilters,
  );
  const [appliedFilters, setAppliedFilters] = useState<IEmployeeReportFilters>(
    createEmptyEmployeeReportFilters,
  );
  const [filterResetKey, setFilterResetKey] = useState(0);
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  const [isMobile, setIsMobile] = useState(false);

  const [pageNumber, setPageNumber] = useState(1);
  const [pageSize, setPageSize] = useState(DEFAULT_PAGE_SIZE);
  const [reports, setReports] = useState<IEmployeeReportItem[]>([]);
  const [pagination, setPagination] =
    useState<IEmployeeReportPagination>(INITIAL_PAGINATION);
  const [enumCatalog, setEnumCatalog] = useState<IReportEnumCatalog>(
    EMPTY_REPORT_ENUM_CATALOG,
  );
  const [loadError, setLoadError] = useState(false);
  const [isAddOpen, setIsAddOpen] = useState(false);

  const fetchReports = useCallback(
    async (
      values: {
        filters: IEmployeeReportFilters;
        pageNumber: number;
        pageSize: number;
      },
      { signal }: { signal: AbortSignal },
    ) => {
      const params = buildEmployeeReportParams(
        values.filters,
        values.pageNumber,
        values.pageSize,
      );

      if (ownOnly) {
        if (ownEmployeeId === null) {
          return normalizeEmployeeReportsResponse(
            { value: { list: [] } },
            {
              pageNumber: values.pageNumber,
              pageSize: values.pageSize,
            },
          );
        }
        params.EmployeeId = ownEmployeeId;
      }

      const res = await getEmployeeReports(params, { signal });

      return normalizeEmployeeReportsResponse(res, {
        pageNumber: values.pageNumber,
        pageSize: values.pageSize,
      });
    },
    [ownOnly, ownEmployeeId],
  );

  const onReportsLoaded = useCallback((result: IEmployeeReportsResult) => {
    setLoadError(false);
    setReports(result.list);
    setPagination(result.pagination);
  }, []);

  const onReportsError = useCallback((error: unknown) => {
    console.error("ERROR_IN_GET_EMPLOYEE_REPORTS", error);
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
    let isActive = true;

    getBackupTypeOptions({ silent: true })
      .then((res) => {
        if (!isActive) return;
        const options = toEnumOptions(res?.data);
        if (options.length === 0) return;
        setEnumCatalog((prev) => ({ ...prev, backupTypes: options }));
      })
      .catch((error) => {
        console.error("ERROR_IN_GET_BACKUP_TYPES", error);
      });

    getBackupLocationTypeOptions({ silent: true })
      .then((res) => {
        if (!isActive) return;
        const options = toEnumOptions(res?.data);
        if (options.length === 0) return;
        setEnumCatalog((prev) => ({ ...prev, backupLocations: options }));
      })
      .catch((error) => {
        console.error("ERROR_IN_GET_BACKUP_LOCATION_TYPES", error);
      });

    getBackupStatusTypeOptions({ silent: true })
      .then((res) => {
        if (!isActive) return;
        const options = toEnumOptions(res?.data);
        if (options.length === 0) return;
        setEnumCatalog((prev) => ({ ...prev, backupStatuses: options }));
      })
      .catch((error) => {
        console.error("ERROR_IN_GET_BACKUP_STATUS_TYPES", error);
      });

    return () => {
      isActive = false;
    };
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
    setDraftFilters(createEmptyEmployeeReportFilters());
    setAppliedFilters(createEmptyEmployeeReportFilters());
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

  const activeFilterCount = countEmployeeReportFilters(appliedFilters);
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
          <EmployeeReportDocument
            key={report.key}
            report={report}
            catalog={enumCatalog}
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
            disabled={isLoading}
            resetKey={filterResetKey}
            hideEmployeeFilter={ownOnly}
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
