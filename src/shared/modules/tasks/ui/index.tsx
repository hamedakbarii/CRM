import { Grid, Stack } from "@mui/material";
import { Breadcrumb } from "@/shared/ui/breadCrumb";
import Container from "@/shared/modules/container";
import { TasksProvider } from "./context";
import { Sidebar } from "./components/sidebar";
import { SidebarToggleButton } from "../../../ui/sidebarToggleButton";
import { Actions } from "./components/actions";
import { Table } from "./components/table";
import { Filter } from "./components/filter";
import { StatusHelper } from "./components/statusHelper";
import { cn } from "@/shared/lib";
import {
  AdminRoutes,
  AdminRoutesLabel,
} from "@/app/routes/privateRoutes/admin/types";
import { useState, useEffect, useRef } from "react";
import { ICONS } from "@/shared/constants/icons";
import { ButtonUI } from "@/shared/ui/buttonUI";

const TasksPage = () => {
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  const [isMobile, setIsMobile] = useState(false);
  const sidebarRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const checkScreenSize = () => {
      const mobileView = window.innerWidth < 768;
      setIsMobile(mobileView);
      if (!mobileView) {
        setIsSidebarOpen(false);
      } else {
        setIsSidebarOpen(false);
      }
    };

    checkScreenSize();
    window.addEventListener("resize", checkScreenSize);
    return () => window.removeEventListener("resize", checkScreenSize);
  }, []);

  // بستن سایدبار با کلیک بیرون
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (
        isSidebarOpen &&
        sidebarRef.current &&
        !sidebarRef.current.contains(event.target as Node)
      ) {
        setIsSidebarOpen(false);
      }
    };

    // اضافه کردن/حذف کردن overflow:hidden برای جلوگیری از اسکرول
    if (isSidebarOpen) {
      document.body.style.overflow = "hidden";
    } else {
      document.body.style.overflow = "";
    }

    document.addEventListener("mousedown", handleClickOutside);
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
      document.body.style.overflow = "";
    };
  }, [isSidebarOpen]);

  const toggleSidebar = () => {
    setIsSidebarOpen(!isSidebarOpen);
  };

  const closeSidebar = () => {
    setIsSidebarOpen(false);
  };

  return (
    <Container className="h-screen overflow-auto">
      <Breadcrumb
        prevRoutes={[
          { title: AdminRoutesLabel[AdminRoutes.Home], path: AdminRoutes.Home },
        ]}
        currentRoute={AdminRoutesLabel[AdminRoutes.Tasks]}
      />
      <TasksProvider>
        <Grid
          container
          spacing={2}
          className="min-h-[calc(100vh-180px)] relative"
        >
          {isSidebarOpen && (
            <div
              className="fixed inset-0 bg-black/30 z-40 transition-opacity duration-300 ease-out animate-fade-in "
              onClick={closeSidebar}
            />
          )}

          <div
            ref={sidebarRef}
            className={cn(
              "fixed top-0 right-0 h-full z-50 transition-transform duration-300 ease-out z-[10000]",
              isSidebarOpen
                ? "translate-x-0"
                : "translate-x-full md:translate-x-full lg:translate-x-full"
            )}
            style={{
              width: isMobile ? "85%" : "25%",
              maxWidth: isMobile ? "320px" : "none",
            }}
          >
            <div className="w-full h-full flex flex-col gap-4 bg-white p-4 shadow-2xl">
              <div
                className={cn(
                  "flex justify-end mb-2",
                  isMobile ? "flex" : "hidden"
                )}
              >
                <ButtonUI
                  className="w-8 h-8 flex items-center justify-center"
                  color="inherit"
                  onClick={closeSidebar}
                >
                  <ICONS.Close className="w-5 h-5" />
                </ButtonUI>
              </div>
              <Sidebar />
            </div>
          </div>

          {/* بخش اصلی محتوا */}
          <Grid
            size={12}
            className={cn(
              "flex flex-col !space-y-1 transition-all duration-300",
              isSidebarOpen && isMobile ? "pointer-events-none opacity-50" : ""
            )}
          >
            <Stack className="!flex !flex-row justify-between pl-2">
              <div className="flex gap-1 items-center justify-center">
                <SidebarToggleButton onClick={toggleSidebar} />
                <Actions />
              </div>
              <Filter />
            </Stack>
            <Stack className="flex-1 !space-y-2 min-h-0">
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
