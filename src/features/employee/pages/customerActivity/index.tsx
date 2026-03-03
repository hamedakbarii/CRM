import { useAppSelector } from "@/app/store/hooks/useAppSelector";

import { Breadcrumb } from "@/shared/ui/breadCrumb";
import Container from "@/shared/modules/container";
import CustomerActivities from "@/shared/modules/customerActivities/ui";

import {
  EmployeeRoutes,
  EmployeeRoutesLabel,
} from "@/app/routes/privateRoutes/employee/types";
import { Stack } from "@mui/material";

const CustomerActivitiesPage = () => {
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
        currentRoute={EmployeeRoutesLabel[EmployeeRoutes.CustomerActivities]}
      />

      <Stack className="h-[calc(100vh-140px)]">
        <CustomerActivities
          employeeId={userInfo?.employeeId ?? undefined}
          withFilter
        />
      </Stack>
    </Container>
  );
};

export default CustomerActivitiesPage;
