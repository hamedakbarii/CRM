import { Grid } from "@mui/material";

import { Breadcrumb } from "@/shared/ui/breadCrumb";
import Container from "@/shared/modules/container";

import { EmployeesProvider } from "./context";
import { Actions } from "./components/actions";
import { Table } from "./components/table";
import { Sidebar } from "./components/sidebar";

import {
  AdminRoutes,
  AdminRoutesLabel,
} from "@/app/routes/privateRoutes/admin/types";
import { cn } from "@/shared/lib";

interface EmployeesPageProps {
  isModal?: boolean;
}

const EmployeesPage = ({ isModal }: EmployeesPageProps) => {
  return (
    <Container className="h-screen overflow-auto">
      {!isModal && (
        <Breadcrumb
          prevRoutes={[
            {
              title: AdminRoutesLabel[AdminRoutes.Home],
              path: AdminRoutes.Home,
            },
          ]}
          currentRoute={AdminRoutesLabel[AdminRoutes.Employees]}
        />
      )}

      <EmployeesProvider>
        <Grid
          container
          spacing={3}
          className={cn(
            "h-[calc(100vh-150px)]",
            isModal && "h-[calc(100vh-70px)]"
          )}
        >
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
      </EmployeesProvider>
    </Container>
  );
};

export default EmployeesPage;
