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
    <Container>
      <Breadcrumb
        prevRoutes={[
          {
            title: EmployeeRoutesLabel[EmployeeRoutes.Home],
            path: EmployeeRoutes.Home,
          },
        ]}
        currentRoute={EmployeeRoutesLabel[EmployeeRoutes.CustomerNotes]}
      />

      <CustomerNotes
        employeeId={userInfo?.employeeId ?? undefined}
        withFilter
      />
    </Container>
  );
};

export default CustomerNotesPage;
