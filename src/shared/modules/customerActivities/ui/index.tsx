import { Grid, Stack } from "@mui/material";

import { CustomerActivitiesProvider } from "./context";
import { Sidebar } from "./components/sidebar";
import { Actions } from "./components/actions";
import { Table } from "./components/table";

import { ActivityType } from "@/shared/constants/enums/activityType";
import { useEffect, useState } from "react";
import { SidebarToggleButton } from "@/shared/ui/sidebarToggleButton";
import { cn } from "@/shared/lib";
import { SidebarFilterContainer } from "@/shared/ui/filterSidebarContainer";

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
   const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  const [isMobile, setIsMobile] = useState(false);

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

  if (withFilter)
    return (
      <CustomerActivitiesProvider
        customerId={customerId}
        employee={employee}
        type={type}
        completionTime={completionTime}
      >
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
                    isSidebarOpen && isMobile ? "pointer-events-none opacity-50" : ""
                  )}
                >
                  <Stack className="!flex !flex-row justify-between pl-2">
                    <div className="flex gap-1 items-center justify-center">
                      <SidebarToggleButton onClick={toggleSidebar} />
                      <Actions />
                    </div>
                  </Stack>
                  <Stack className="flex-1 !space-y-2 min-h-0">
                    <div className="bg-white rounded-lg shadow-sm p-2 overflow-hidden h-full">
                      <Table />
                    </div>
                    
                  </Stack>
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
