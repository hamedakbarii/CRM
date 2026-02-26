import { Grid } from "@mui/material";

import { Breadcrumb } from "@/shared/ui/breadCrumb";
import { Container } from "@/shared/ui/container";

import { SupportContractsProvider } from "./context";
// import { Sidebar } from "./components/sidebar";
import { Actions } from "./components/actions";
import { Table } from "./components/table";

const SupportContractsPage = () => {
  return (
    <Container>
      <Breadcrumb
        prevRoutes={[{ title: "داشبورد", path: "/" }]}
        currentRoute="کارمندان"
      />

      <SupportContractsProvider>
        <Grid container spacing={3} className="h-[calc(100vh-140px)]">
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
    </Container>
  );
};

export default SupportContractsPage;
