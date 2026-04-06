import { Stack } from "@mui/material";

import { useAppSelector } from "@/app/store/hooks/useAppSelector";
import { Breadcrumb } from "@/shared/ui/breadCrumb";
import Container from "@/shared/modules/container";
import CustomerNotes from "@/shared/modules/customerNotes/ui";

import {
  EmployeeRoutes,
  EmployeeRoutesLabel,
} from "@/app/routes/privateRoutes/employee/types";

const CustomerNotesPage = () => {
  const { userInfo } = useAppSelector((s) => s.user);
  return (
    <Container className="h-screen overflow-auto">
      <Breadcrumb
        prevRoutes={[
          {
            title: EmployeeRoutesLabel[EmployeeRoutes.Home],
            path: EmployeeRoutes.Home,
          },
        ]}
        currentRoute={EmployeeRoutesLabel[EmployeeRoutes.CustomerNotes]}
      />
      <Stack className="h-[calc(100vh-150px)]">
        <CustomerNotes
          employeeId={userInfo?.employeeId ?? undefined}
          withFilter
        />
      </Stack>
    </Container>
  );
};

export default CustomerNotesPage;
