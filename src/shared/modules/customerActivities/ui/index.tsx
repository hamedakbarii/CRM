import { Grid } from "@mui/material";

import { CustomerActivitiesProvider } from "./context";
import { Sidebar } from "./components/sidebar";
import { Actions } from "./components/actions";
import { Table } from "./components/table";

import { ActivityType } from "@/shared/constants/enums/activityType";
import { DayValue } from "@hassanmojab/react-modern-calendar-datepicker";

interface CustomerActivitiesProps {
  customerId?: number;
  employeeId?: number;
  type?: ActivityType;
  completionTime?: DayValue;
  withFilter?: boolean;
}

const CustomerActivities = ({
  customerId,
  employeeId,
  type,
  completionTime,
  withFilter,
}: CustomerActivitiesProps) => {
  if (withFilter)
    return (
      <CustomerActivitiesProvider
        customerId={customerId}
        employeeId={employeeId}
        type={type}
        completionTime={completionTime}
      >
        <Grid container spacing={3} className="h-full">
          <Grid
            size={{
              xs: 12,
              sm: 2.5,
            }}
            className="overflow-y-auto h-full relative !pt-1.5"
          >
            <Sidebar />
          </Grid>
          <Grid
            size={{
              xs: 12,
              sm: 9.5,
            }}
            className="!space-y-2 h-11/12 !pt-0.5"
          >
            <Actions />
            <Table />
          </Grid>
        </Grid>
      </CustomerActivitiesProvider>
    );

  return (
    <CustomerActivitiesProvider
      customerId={customerId}
      employeeId={employeeId}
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
