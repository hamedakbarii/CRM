import { Breadcrumb } from "@/shared/ui/breadCrumb";
import { Container } from "@/shared/ui/container";

import { EmployeesProvider } from "./context";
import { Actions } from "./components/actions";
import { Table } from "./components/table";

export const EmployeesPage = () => {
  return (
    <Container>
      <Breadcrumb
        prevRoutes={[{ title: "داشبورد", path: "/" }]}
        currentRoute="کارمندان"
      />

      <EmployeesProvider>
        <Actions />
        <Table />
      </EmployeesProvider>
    </Container>
  );
};
