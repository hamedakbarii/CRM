import { ActivityRecurrence } from "@/shared/constants/enums/activityRecurrence";
import { ActivityType } from "@/shared/constants/enums/activityType";

interface IGetCustomerActivityResponse {
  id: number;
  description: string;
  type: ActivityType;
  scheduledAt: string;
  recurrence: ActivityRecurrence;
  employeeId: number;
  contractSupportId: number;
}

export { IGetCustomerActivityResponse };
