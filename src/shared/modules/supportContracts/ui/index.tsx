import { Grid } from "@mui/material";

import { SupportContractsProvider } from "./context";
import { Actions } from "./components/actions";
import { Table } from "./components/table";
import { Sidebar } from "./components/sidebar";

interface SupportContractsProps {
  customerId: number;
  withFilter?: boolean;
}

const SupportContracts = ({
  customerId,
  withFilter,
}: SupportContractsProps) => {
  if (withFilter)
    return (
      <SupportContractsProvider customerId={customerId}>
        <Grid container spacing={3} className="h-[calc(100vh-150px)]">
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
      </SupportContractsProvider>
    );

  return (
    <SupportContractsProvider customerId={customerId}>
      <Grid container spacing={3}>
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
    </SupportContractsProvider>
  );
};

export default SupportContracts;
