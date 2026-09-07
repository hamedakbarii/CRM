import { useSearchParams } from "react-router-dom";
import { Stack } from "@mui/material";
import { useAppSelector } from "@/app/store/hooks/useAppSelector";
import Container from "@/shared/modules/container";
import CustomerActivities from "@/shared/modules/customerActivities/ui";
import { ActivityStatus } from "@/shared/constants/enums/activityStatus";

const CustomerActivitiesPage = () => {
  const { userInfo } = useAppSelector((s) => s.user);
  const [searchParams] = useSearchParams();
  const completionTime = searchParams.get("completionTime");
  const activityStatusParam = searchParams.get("ActivityStatus");
  const activityStatus =
    activityStatusParam === String(ActivityStatus.Open)
      ? ActivityStatus.Open
      : activityStatusParam === String(ActivityStatus.Close)
        ? ActivityStatus.Close
        : undefined;
  const employeeId = Number(searchParams.get("EmployeeId"));

  return (
    <Container className="h-screen overflow-auto">
      <Stack className="h-[calc(100vh-150px)]">
        <CustomerActivities
          employee={
            employeeId
              ? {
                  id: employeeId,
                  name: userInfo?.name ?? "",
                }
              : undefined
          }
          completionTime={
            completionTime ? new Date(completionTime).toISOString() : undefined
          }
          status={activityStatus}
          withFilter
        />
      </Stack>
    </Container>
  );
};

export default CustomerActivitiesPage;
