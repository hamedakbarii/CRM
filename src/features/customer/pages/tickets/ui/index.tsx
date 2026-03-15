import { Grid } from "@mui/material";

import { Breadcrumb } from "@/shared/ui/breadCrumb";
import Container from "@/shared/modules/container";

import { TicketsProvider } from "./context";
import { Sidebar } from "./components/sidebar";
import { Actions } from "./components/actions";
import { Table } from "./components/table";

import {
  CustomerRoutes,
  CustomerRoutesLabel,
} from "@/app/routes/privateRoutes/customer/types";

const TicketsPage = () => {
  return (
    <Container>
      <Breadcrumb
        prevRoutes={[
          {
            title: CustomerRoutesLabel[CustomerRoutes.Home],
            path: CustomerRoutes.Home,
          },
        ]}
        currentRoute={CustomerRoutesLabel[CustomerRoutes.Tickets]}
      />

      <TicketsProvider>
        <Grid container spacing={3} className="h-[calc(100vh-140px)]">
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
      </TicketsProvider>
    </Container>
  );
};

export default TicketsPage;
