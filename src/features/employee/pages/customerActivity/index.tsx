import { useSearchParams } from "react-router-dom";
import { Stack } from "@mui/material";

import { useAppSelector } from "@/app/store/hooks/useAppSelector";

import { Breadcrumb } from "@/shared/ui/breadCrumb";
import Container from "@/shared/modules/container";
import CustomerActivities from "@/shared/modules/customerActivities/ui";

import {
  EmployeeRoutes,
  EmployeeRoutesLabel,
} from "@/app/routes/privateRoutes/employee/types";
// import { useEffect } from "react";

const CustomerActivitiesPage = () => {
  const { userInfo } = useAppSelector((s) => s.user);
  const [searchParams] = useSearchParams();

  const completionTime = searchParams.get("completionTime");

  // useEffect(() => {
  //   console.log('userInfo==>', userInfo);
  // }, [userInfo])

  return (
    <Container className="h-screen overflow-auto">
      <Breadcrumb
        prevRoutes={[
          {
            title: EmployeeRoutesLabel[EmployeeRoutes.Home],
            path: EmployeeRoutes.Home,
          },
        ]}
        currentRoute={EmployeeRoutesLabel[EmployeeRoutes.CustomerActivities]}
      />

      <Stack className="h-[calc(100vh-150px)]">
        <CustomerActivities
          employee={
            userInfo?.employeeId
              ? {
                id: userInfo.employeeId,
                name: userInfo.name,
              }
              : undefined
          }
          completionTime={
            completionTime ? new Date(completionTime).toISOString() : undefined
          }
          withFilter
        />
      </Stack>
    </Container>
  );
};

export default CustomerActivitiesPage;
