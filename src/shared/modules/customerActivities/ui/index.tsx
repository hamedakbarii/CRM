import { Grid } from "@mui/material";

import { CustomerActivitiesProvider } from "./context";
import { Sidebar } from "./components/sidebar";
import { Actions } from "./components/actions";
import { Table } from "./components/table";

interface CustomerActivitiesProps {
  customerId?: number;
  employeeId?: number;
  withFilter?: boolean;
}

const CustomerActivities = ({
  customerId,
  employeeId,
  withFilter,
}: CustomerActivitiesProps) => {
  console.log({ customerId });
  if (withFilter)
    return (
      <CustomerActivitiesProvider
        customerId={customerId}
        employeeId={employeeId}
      >
        <Grid container spacing={3} className="h-full">
          <Grid
            size={{
              xs: 12,
              sm: 2,
            }}
            className="overflow-y-auto h-full relative !pt-1.5"
          >
            <Sidebar />
          </Grid>
          <Grid
            size={{
              xs: 12,
              sm: 10,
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
    <CustomerActivitiesProvider customerId={customerId} employeeId={employeeId}>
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
