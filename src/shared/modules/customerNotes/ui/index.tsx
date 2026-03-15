import { Grid } from "@mui/material";

import { CustomerNotesProvider } from "./context";
import { Sidebar } from "./components/sidebar";
import { Actions } from "./components/actions";
import { Table } from "./components/table";

interface CustomerNotesProps {
  customerInfo?: {
    id: number;
    name: string;
    picture: string | null;
  };
  employeeId?: number;
  withFilter?: boolean;
}

const CustomerNotes = ({
  customerInfo,
  employeeId,
  withFilter,
}: CustomerNotesProps) => {
  if (withFilter)
    return (
      <CustomerNotesProvider
        customerInfo={customerInfo}
        employeeId={employeeId}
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
      </CustomerNotesProvider>
    );

  return (
    <CustomerNotesProvider customerInfo={customerInfo} employeeId={employeeId}>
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
    </CustomerNotesProvider>
  );
};

export default CustomerNotes;
