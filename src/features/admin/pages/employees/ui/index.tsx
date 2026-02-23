import { Breadcrumb } from "@/common/ui/breadCrumb";
import { Stack } from "@mui/material";
import { EmployeesProvider } from "./context";
import { Actions } from "./components/actions";
import { Table } from "./components/table";

export const EmployeesPage = () => {
  return (
    <Stack className="space-y-3 px-2 py-4">
      <Breadcrumb
        prevRoutes={[{ title: "داشبورد", path: "/" }]}
        currentRoute="کارمندان"
      />

      <EmployeesProvider>
        <Actions />
        <Table />
      </EmployeesProvider>
    </Stack>
  );
};
