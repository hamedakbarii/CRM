import { Grid, Stack } from "@mui/material";
import Container from "@/shared/modules/container";
import { CustomersProvider } from "./context";
import { Sidebar } from "./components/sidebar";
import { Actions } from "./components/actions";
import { Table } from "./components/table";
import { useEffect, useState } from "react";
import { SidebarToggleButton } from "@/shared/ui/sidebarToggleButton";
import { cn } from "@/shared/lib";
import { SidebarFilterContainer } from "@/shared/ui/filterSidebarContainer";
import Filter from "./components/filter";
import localStorageUtils from "@/shared/lib/utils/localStorage";

const CustomersPage = () => {
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  const [isMobile, setIsMobile] = useState(false);
  const [hasActiveFilters, setHasActiveFilters] = useState(false);

  const checkActiveFilters = () => {
    const lc = localStorageUtils.getItem("customerParams");
    const filters = lc?.filters;

    if (!filters) {
      setHasActiveFilters(false);
      return;
    }

    const hasFilters = Object.values(filters).some((filter: any) => {
      const ignoreFields = ["pageNumber", "pageSize"];

      return Object.entries(filter).some(([field, value]) => {
        if (ignoreFields.includes(field)) return false;

        if (value === null || value === undefined) return false;
        if (typeof value === "string" && value.trim() === "") return false;
        if (Array.isArray(value) && value.length === 0) return false;

        if (field === "duePurchesDateRange" && typeof value === "object") {
          const dateRange = value as { from: any; to: any };
          return (
            (dateRange.from !== null && dateRange.from !== undefined) ||
            (dateRange.to !== null && dateRange.to !== undefined)
          );
        }

        return true;
      });
    });

    // console.log("Has active filters:", hasFilters);
    setHasActiveFilters(hasFilters);
  };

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

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    checkActiveFilters();

    const handleStorageChange = () => {
      checkActiveFilters();
    };

    window.addEventListener("storage", handleStorageChange);
    return () => window.removeEventListener("storage", handleStorageChange);
  }, []);

  useEffect(() => {
    const interval = setInterval(() => {
      checkActiveFilters();
    }, 500);

    return () => clearInterval(interval);
  }, []);

  return (
    <Container className="h-screen! overflow-auto">
      <CustomersProvider>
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
            <Sidebar />
          </SidebarFilterContainer>
          
          <Grid
            size={12}
            className={cn(
              "flex flex-col !space-y-1 transition-all duration-300",
              isSidebarOpen && isMobile ? "pointer-events-none opacity-50" : "",
            )}
          >
            <Stack className="!flex !flex-row justify-between items-center w-full">
              <div className="flex gap-1 items-center justify-center">
                <div>
                  {hasActiveFilters && (
                    <div className="w-2 h-2 bg-red-500 rounded-full absolute top-1 right-1 z-10 ring-2 ring-white"></div>
                  )}
                  <SidebarToggleButton onClick={toggleSidebar} />
                </div>
                <Actions />
              </div>

              <Filter />
            </Stack>

            <Stack className="flex-1 !space-y-2 min-h-0">
              <div className="bg-white rounded-lg shadow-sm p-2 overflow-hidden h-full">
                <Table />
              </div>
            </Stack>
          </Grid>
        </Grid>
      </CustomersProvider>
    </Container>
  );
};

export default CustomersPage;
