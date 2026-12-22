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

import { getBackupReports, getBackupTypeOptions, getTaskReports } from "../services";
import { AddBackupReportModal } from "./components/addBackupReportModal";
import { Actions } from "./components/actions";
import { BackupReportDetailsModal } from "./components/backupReportDetailsModal";
import { BackupReportSidebar } from "./components/sidebar";
import { BackupReportsTable } from "./components/backupReportsTable";
import { TaskReportSidebar } from "./components/taskReportSidebar";
import { TaskReportsTable } from "./components/taskReportsTable";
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
import {
  buildTaskReportParams,
  countTaskReportFilters,
  createEmptyTaskReportFilters,
  normalizeTaskReportsResponse,
} from "./utils/taskReportUtils";
import type {
  ITaskReportFilters,
  ITaskReportNormalized,
  ITaskReportPagination,
  ITaskReportsResult,
} from "./utils/taskReportUtils";

type ReportsActiveTab = "backup" | "task";

const DEFAULT_PAGE_SIZE = 10;

const INITIAL_PAGINATION: IBackupReportPagination = {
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
  const { userInfo } = useAppSelector((s) => s.user);
  const ownEmployeeId = ownOnly ? userInfo?.employeeId ?? null : null;

  const [activeTab, setActiveTab] = useState<ReportsActiveTab>("backup");

  const [draftFilters, setDraftFilters] = useState<IReportFilters>(
    createEmptyReportFilters,
  );
  const [appliedFilters, setAppliedFilters] = useState<IReportFilters>(
    createEmptyReportFilters,
  );
  const [filterResetKey, setFilterResetKey] = useState(0);
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  const [isMobile, setIsMobile] = useState(false);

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

  const [taskDraftFilters, setTaskDraftFilters] =
    useState<ITaskReportFilters>(createEmptyTaskReportFilters);
  const [taskAppliedFilters, setTaskAppliedFilters] =
    useState<ITaskReportFilters>(createEmptyTaskReportFilters);
  const [taskFilterResetKey, setTaskFilterResetKey] = useState(0);
  const [taskPageNumber, setTaskPageNumber] = useState(1);
  const [taskPageSize, setTaskPageSize] = useState(DEFAULT_PAGE_SIZE);
  const [taskReports, setTaskReports] = useState<ITaskReportNormalized[]>([]);
  const [taskPagination, setTaskPagination] =
    useState<ITaskReportPagination>(INITIAL_PAGINATION);
  const [taskLoadError, setTaskLoadError] = useState(false);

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

      if (ownOnly) {
        if (ownEmployeeId === null) {
          return normalizeReportsResponse([], {
            pageNumber: values.pageNumber,
            pageSize: values.pageSize,
          });
        }
        params.EmployeeId = ownEmployeeId;
      }

      const res = await getBackupReports(params, { signal });

      return normalizeReportsResponse(res?.data, {
        pageNumber: values.pageNumber,
        pageSize: values.pageSize,
      });
    },
    [ownOnly, ownEmployeeId],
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

  const fetchTaskReports = useCallback(
    async (
      values: {
        filters: ITaskReportFilters;
        pageNumber: number;
        pageSize: number;
      },
      { signal }: { signal: AbortSignal },
    ) => {
      const params = buildTaskReportParams(
        values.filters,
        values.pageNumber,
        values.pageSize,
      );

      if (ownOnly) {
        if (ownEmployeeId === null) {
          return normalizeTaskReportsResponse([], {
            pageNumber: values.pageNumber,
            pageSize: values.pageSize,
          });
        }
        params.EmployeeId = ownEmployeeId;
      }

      const res = await getTaskReports(params, { signal });

      return normalizeTaskReportsResponse(res, {
        pageNumber: values.pageNumber,
        pageSize: values.pageSize,
      });
    },
    [ownOnly, ownEmployeeId],
  );

  const onTaskReportsLoaded = useCallback((result: ITaskReportsResult) => {
    setTaskLoadError(false);
    setTaskReports(result.list);
    setTaskPagination(result.pagination);
  }, []);

  const onTaskReportsError = useCallback((error: unknown) => {
    console.error("ERROR_IN_GET_TASK_REPORTS", error);
    setTaskLoadError(true);
  }, []);

  const onTaskReportsLoad = useCallback((isPending: boolean) => {
    if (isPending) setTaskLoadError(false);
  }, []);

  const { isPending: isTaskLoading, onSubmit: loadTaskReports } =
    useAbortableCall(
      fetchTaskReports,
      onTaskReportsLoaded,
      onTaskReportsError,
      onTaskReportsLoad,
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

    getBackupTypeOptions()
      .then((res) => {
        if (!isActive) return;
        const list = Array.isArray(res?.data) ? res.data : [];
        if (list.length === 0) return;

        setEnumCatalog((prev) => ({
          ...prev,
          backupTypes: list.map((item) => ({
            value: item.key,
            label: item.label,
          })),
        }));
      })
      .catch((error) => {
        console.error("ERROR_IN_GET_BACKUP_TYPES", error);
      });

    return () => {
      isActive = false;
    };
  }, []);

  useEffect(() => {
    if (activeTab !== "backup") return;
    loadReports({ filters: appliedFilters, pageNumber, pageSize });
  }, [activeTab, appliedFilters, pageNumber, pageSize, loadReports]);

  useEffect(() => {
    if (activeTab !== "task") return;
    loadTaskReports({
      filters: taskAppliedFilters,
      pageNumber: taskPageNumber,
      pageSize: taskPageSize,
    });
  }, [
    activeTab,
    taskAppliedFilters,
    taskPageNumber,
    taskPageSize,
    loadTaskReports,
  ]);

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
    setDraftFilters(createEmptyReportFilters());
    setAppliedFilters(createEmptyReportFilters());
    setPageNumber(1);
    setFilterResetKey((prev) => prev + 1);
  };

  const handleRefresh = () => {
    loadReports({ filters: appliedFilters, pageNumber, pageSize });
  };

  const handleTaskSearch = () => {
    setTaskPageNumber(1);
    setTaskAppliedFilters({
      ...taskDraftFilters,
      dateRange: { ...taskDraftFilters.dateRange },
    });
  };

  const handleTaskResetFilters = () => {
    setTaskDraftFilters(createEmptyTaskReportFilters());
    setTaskAppliedFilters(createEmptyTaskReportFilters());
    setTaskPageNumber(1);
    setTaskFilterResetKey((prev) => prev + 1);
  };

  const handleTaskRefresh = () => {
    loadTaskReports({
      filters: taskAppliedFilters,
      pageNumber: taskPageNumber,
      pageSize: taskPageSize,
    });
  };

  const handleTaskPaginationLoad = useCallback(
    (pageZeroBased: number, nextPageSize: number) => {
      setTaskPageNumber(pageZeroBased + 1);
      setTaskPageSize(nextPageSize);
    },
    [],
  );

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

  const handleDetailLoaded = useCallback((report: IBackupReportNormalized) => {
    setEnumCatalog((prev) => mergeReportEnumCatalog(prev, [report]));
  }, []);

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

  const activeFilterCount = countActiveFilters(appliedFilters);
  const hasReports = reports.length > 0;
  const taskActiveFilterCount = countTaskReportFilters(taskAppliedFilters);
  const hasTaskReports = taskReports.length > 0;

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
        ) : null}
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

  let taskTableContent: ReactNode;

  if (isTaskLoading && !hasTaskReports) {
    taskTableContent = (
      <TaskReportsTable
        loading
        reports={[]}
        pagination={INITIAL_PAGINATION}
        onPaginationLoad={handleTaskPaginationLoad}
      />
    );
  } else if (taskLoadError && !hasTaskReports) {
    taskTableContent = (
      <div className="flex h-full flex-col items-center justify-center gap-3 rounded-xl border border-dashed border-rose-200 bg-rose-50/40 p-8 text-center">
        <span className="flex size-12 items-center justify-center rounded-2xl bg-rose-100 text-rose-500">
          <ICONS.ServerCrash className="size-6" />
        </span>
        <div>
          <p className="text-sm font-bold text-slate-700">
            دریافت گزارش‌های تسک ناموفق بود
          </p>
          <p className="mt-1 text-[11px] leading-5 text-slate-400">
            اتصال به سرور یا دسترسی شما به این بخش را بررسی کنید.
          </p>
        </div>
        <ButtonUI
          type="button"
          disabled={isTaskLoading}
          onClick={handleTaskRefresh}
          startIcon={<ICONS.Refresh className="size-4" />}
          className="!text-xs"
        >
          تلاش دوباره
        </ButtonUI>
      </div>
    );
  } else if (!hasTaskReports) {
    taskTableContent = (
      <div className="flex h-full flex-col items-center justify-center gap-3 rounded-xl border border-dashed border-slate-200 bg-slate-50/40 p-8 text-center">
        <span className="flex size-12 items-center justify-center rounded-2xl bg-primary/10 text-primary-dark">
          <ICONS.History className="size-6" />
        </span>
        <div>
          <p className="text-sm font-bold text-slate-700">
            {taskActiveFilterCount > 0
              ? "گزارشی با این فیلترها پیدا نشد"
              : "هنوز گزارش تسکی ثبت نشده است"}
          </p>
          <p className="mt-1 text-[11px] leading-5 text-slate-400">
            {taskActiveFilterCount > 0
              ? "فیلترها را تغییر دهید یا فیلترها را حذف کنید."
              : "پس از فعالیت تسک‌ها، گزارش‌ها در این بخش نمایش داده می‌شوند."}
          </p>
        </div>
        {taskActiveFilterCount > 0 ? (
          <ButtonUI
            type="button"
            variant="outlined"
            color="inherit"
            onClick={handleTaskResetFilters}
            startIcon={<ICONS.Close className="size-4" />}
            className="!text-xs"
          >
            حذف فیلترها
          </ButtonUI>
        ) : null}
      </div>
    );
  } else {
    taskTableContent = (
      <TaskReportsTable
        reports={taskReports}
        pagination={taskPagination}
        loading={isTaskLoading}
        onPaginationLoad={handleTaskPaginationLoad}
      />
    );
  }

  const currentIsLoading = activeTab === "backup" ? isLoading : isTaskLoading;
  const currentActiveFilterCount =
    activeTab === "backup" ? activeFilterCount : taskActiveFilterCount;
  const currentTableContent =
    activeTab === "backup" ? tableContent : taskTableContent;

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
          {activeTab === "backup" ? (
            <BackupReportSidebar
              filters={draftFilters}
              catalog={enumCatalog}
              disabled={isLoading}
              resetKey={filterResetKey}
              hideEmployeeFilter={ownOnly}
              onChange={setDraftFilters}
              onSearch={handleSearch}
              onReset={handleResetFilters}
            />
          ) : (
            <TaskReportSidebar
              filters={taskDraftFilters}
              disabled={isTaskLoading}
              resetKey={taskFilterResetKey}
              hideEmployeeFilter={ownOnly}
              onChange={setTaskDraftFilters}
              onSearch={handleTaskSearch}
              onReset={handleTaskResetFilters}
            />
          )}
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
                isLoading={currentIsLoading}
                onAdd={
                  activeTab === "backup" && canAdd ? handleOpenAdd : undefined
                }
                onRefresh={
                  activeTab === "backup" ? handleRefresh : handleTaskRefresh
                }
              />
            </div>
          </Stack>

          <div className="flex shrink-0 justify-center">
            <div className="inline-flex overflow-hidden rounded-lg border border-gray-300 bg-white">
              <button
                type="button"
                onClick={() => setActiveTab("backup")}
                className={`cursor-pointer border-l border-gray-300 px-4 py-1.5 text-sm transition-colors ${
                  activeTab === "backup"
                    ? "bg-gray-100 font-semibold text-gray-900"
                    : "bg-white text-gray-700 hover:bg-gray-50"
                }`}
              >
                گزارشات بک‌آپ
              </button>
              <button
                type="button"
                onClick={() => setActiveTab("task")}
                className={`cursor-pointer px-4 py-1.5 text-sm transition-colors ${
                  activeTab === "task"
                    ? "bg-gray-100 font-semibold text-gray-900"
                    : "bg-white text-gray-700 hover:bg-gray-50"
                }`}
              >
                گزارشات تسک
              </button>
            </div>
          </div>

          <section className="flex min-h-0 flex-1 flex-col gap-2 overflow-hidden rounded-lg bg-white p-2 shadow-sm">
            <div className="flex shrink-0 flex-wrap items-center justify-between gap-2 px-1">
              {currentActiveFilterCount > 0 && (
                <span className="text-[10px] text-slate-400">
                  {`${toPersianDigits(currentActiveFilterCount)} فیلتر فعال`}
                </span>
              )}
            </div>

            <div className="relative min-h-0 flex-1">
              {currentTableContent}
            </div>
          </section>
        </Grid>
      </Grid>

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
