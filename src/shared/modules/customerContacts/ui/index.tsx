import { Grid } from "@mui/material";

import { CustomerContactsProvider } from "./context";
import { Sidebar } from "./components/sidebar";
import { Actions } from "./components/actions";
import { Table } from "./components/table";

interface CustomerContactsProps {
  customerId: number;
  withFilter?: boolean;
}

const CustomerContacts = ({
  customerId,
  withFilter,
}: CustomerContactsProps) => {
  if (withFilter)
    return (
      <CustomerContactsProvider customerId={customerId}>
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
      </CustomerContactsProvider>
    );

  return (
    <CustomerContactsProvider customerId={customerId}>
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
    </CustomerContactsProvider>
  );
};

export default CustomerContacts;
