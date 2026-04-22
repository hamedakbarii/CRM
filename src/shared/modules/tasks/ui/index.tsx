import { Grid, Stack } from "@mui/material";
import Container from "@/shared/modules/container";
import { TasksProvider } from "./context";
import { SidebarFilterContainer } from "@/shared/ui/filterSidebarContainer";
import { Sidebar } from "./components/sidebar";
import { SidebarToggleButton } from "../../../ui/sidebarToggleButton";
import { Actions } from "./components/actions";
import { Table } from "./components/table";
import { Filter } from "./components/filter";
import { StatusHelper } from "./components/statusHelper";
import { cn } from "@/shared/lib";
import { useState, useEffect } from "react";
import { BadgeUI } from "@/shared/ui/badgeUI";
import localStorageUtils from "@/shared/lib/utils/localStorage";
import { localStoragesName } from "@/shared/constants/enums";

const TasksPage = () => {
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  const [isMobile, setIsMobile] = useState(false);
  const [filterCount, setFilterCount] = useState(0);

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

  const toggleSidebar = () => setIsSidebarOpen((prev) => !prev);
  const closeSidebar = () => setIsSidebarOpen(false);

  const calculateActiveFilters = (filters: any) => {
    if (!filters || typeof filters !== "object") return 0;

    let count = 0;
    for (const key in filters) {
      const value = filters[key];

      if (key === "showMyTask") continue;
      let isEmpty = false;
      console.log(`بررسی ${key}:`, value, "type:", typeof value); // لاگ برای دیباگ

      if (value === null || value === undefined || value === "") {
        isEmpty = true;
        console.log(`${key} خالی است (null/undefined/empty string)`);
      } else if (Array.isArray(value)) {
        isEmpty = value.length === 0;
        console.log(`${key} آرایه است، طول: ${value.length}, خالی: ${isEmpty}`);
      } else if (typeof value === "object") {
        if (key === "showMyTask") {
          isEmpty = value === false;
        } else if (value.from !== undefined || value.to !== undefined) {
          isEmpty = !value.from && !value.to;
          console.log(
            `${key} Range است، from: ${value.from}, to: ${value.to}, خالی: ${isEmpty}`,
          );
        } else {
          isEmpty =
            Object.keys(value).length === 0 ||
            Object.values(value).every(
              (v) =>
                v === null ||
                v === undefined ||
                v === "" ||
                (Array.isArray(v) && v.length === 0),
            );
          console.log(`${key} آبجکت است، خالی: ${isEmpty}`);
        }
      }

      if (!isEmpty) {
        console.log(`فیلتر فعال: ${key} =`, value);
        count++;
      }
    }

    console.log("تعداد کل فیلترها:", count);
    return count;
  };

  useEffect(() => {
    const updateFilterCount = () => {
      const data = localStorageUtils.getItem(localStoragesName.taskParamsKey);
      const count = calculateActiveFilters(data);
      setFilterCount(count);
    };

    // بار اول که صفحه لود میشه، تعداد فیلترها رو محاسبه کن
    updateFilterCount();

    // گوش دادن به event سفارشی برای تغییرات در همین صفحه
    const handleFiltersUpdated = () => {
      updateFilterCount();
    };
    window.addEventListener("filtersUpdated", handleFiltersUpdated);

    // گوش دادن به event استاندارد storage برای تغییرات از تب‌های دیگر مرورگر
    const handleStorageChange = (e: StorageEvent) => {
      if (e.key === localStoragesName.taskParamsKey) {
        updateFilterCount();
      }
    };
    window.addEventListener("storage", handleStorageChange);

    // پاک کردن event listenerها هنگام unmount شدن کامپوننت
    return () => {
      window.removeEventListener("storage", handleStorageChange);
      window.removeEventListener("filtersUpdated", handleFiltersUpdated);
    };
  }, []);

  return (
    <Container className="h-screen overflow-auto">
      <TasksProvider>
        <Grid
          container
          spacing={2}
          className="min-h-[calc(100vh-130px)] relative"
        >
          <SidebarFilterContainer
            isOpen={isSidebarOpen}
            isMobile={isMobile}
            onClose={closeSidebar}
          >
            <Sidebar />
          </SidebarFilterContainer>
          <Grid
            size={12}
            className={cn(
              "flex flex-col space-y-1! transition-all duration-300",
              isSidebarOpen && isMobile ? "pointer-events-none opacity-50" : "",
            )}
          >
            <Stack className="flex! flex-row! justify-between pl-2">
              <div className="flex gap-1 items-center justify-center">
                <div className="relative">
                  <SidebarToggleButton onClick={toggleSidebar} />
                  {filterCount > 0 && (
                    <BadgeUI
                      label={<span className="text-[10px]">{filterCount}</span>}
                      varriant="red"
                      className="absolute top-0 right-0 rounded-full size-5 z-10 flex justify-center items-center"
                    />
                  )}
                </div>
                <Actions />
              </div>
              <Filter />
            </Stack>

            <Stack className="flex-1 space-y-2! min-h-0">
              <div className="bg-white rounded-lg shadow-sm p-2 overflow-hidden h-full">
                <Table />
              </div>
              <StatusHelper />
            </Stack>
          </Grid>
        </Grid>
      </TasksProvider>
    </Container>
  );
};

export default TasksPage;
