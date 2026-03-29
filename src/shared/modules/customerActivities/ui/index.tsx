import { Grid, Stack } from "@mui/material";

import { CustomerActivitiesProvider } from "./context";
import { Sidebar } from "./components/sidebar";
import { Actions } from "./components/actions";
import { Table } from "./components/table";

import { ActivityType } from "@/shared/constants/enums/activityType";
import { useEffect, useState } from "react";
import { SidebarToggleButton } from "@/shared/ui/sidebarToggleButton";
import { ButtonUI } from "@/shared/ui/buttonUI";
import { ICONS } from "@/shared/constants/icons";
import { cn } from "@/shared/lib";

interface CustomerActivitiesProps {
  customerId?: number;
  employee?: {
    id: number;
    name: string;
  };
  type?: ActivityType;
  completionTime?: string;
  withFilter?: boolean;
}

const CustomerActivities = ({
  customerId,
  employee,
  type,
  completionTime,
  withFilter,
}: CustomerActivitiesProps) => {
  const [isSidebarOpen, setIsSidebarOpen] = useState(true);
  const [isMobile, setIsMobile] = useState(false);

  useEffect(() => {
    const checkScreenSize = () => {
      const mobileView = window.innerWidth < 768;
      setIsMobile(mobileView);

      if (!mobileView) {
        setIsSidebarOpen(true);
      } else {
        setIsSidebarOpen(false);
      }
    };

    checkScreenSize();

    window.addEventListener("resize", checkScreenSize);
    return () => window.removeEventListener("resize", checkScreenSize);
  }, []);
  if (withFilter)
    return (
      <CustomerActivitiesProvider
        customerId={customerId}
        employee={employee}
        type={type}
        completionTime={completionTime}
      >
        <Grid container spacing={3} className="h-[calc(100vh-180px)]">
          <Grid
            size={{
              xs: 12,
              md: isSidebarOpen ? 3 : 0,
              lg: isSidebarOpen ? 2.5 : 0,
            }}
            className={cn(
              "relative transition-all duration-300",

              isSidebarOpen ? "block" : "hidden md:hidden lg:hidden"
            )}
          >
            <div className="flex flex-col gap-4 h-full bg-white p-2 shadow-lg md:shadow-none lg:shadow-none relative z-50">
              <div
                className={cn(
                  "flex justify-end mb-2",
                  isMobile ? "flex" : "hidden"
                )}
              >
                <ButtonUI
                  className="w-8 h-8 flex items-center justify-center"
                  color="inherit"
                  onClick={() => setIsSidebarOpen(false)}
                >
                  <ICONS.Close className="w-5 h-5" />
                </ButtonUI>
              </div>

              <Sidebar />
            </div>
          </Grid>
          <Grid
            size={{
              xs: 12,
              md: isSidebarOpen ? 9 : 12,
              lg: isSidebarOpen ? 9.5 : 12,
            }}
            className="flex flex-col !space-y-1"
          >
            <Stack className="!flex !flex-row justify-between pl-2">
              <div className="flex gap-1 items-center justify-center">
                <SidebarToggleButton
                  disabled={!isMobile}
                  onClick={() => {
                    setIsSidebarOpen(!isSidebarOpen);
                  }}
                />
                <Actions />
              </div>
            </Stack>
            <Stack className="flex-1 !space-y-2 min-h-0">
              <div className="bg-white rounded-lg shadow-sm p-2 overflow-hidden h-full">
                <Table />
              </div>
            </Stack>
            <Table />
          </Grid>
        </Grid>
      </CustomerActivitiesProvider>
    );

  return (
    <CustomerActivitiesProvider
      customerId={customerId}
      employee={employee}
      type={type}
      completionTime={completionTime}
    >
      <Grid container spacing={3} className="h-full">
        <Grid
          size={{
            xs: 12,
          }}
          className="!space-y-2 h-11/12 !pt-0.5"
        >
          <Actions />
          <Table />
        </Grid>
      </Grid>
    </CustomerActivitiesProvider>
  );
};

export default CustomerActivities;
