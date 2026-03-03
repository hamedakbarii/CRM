import { ActivityRecurrence } from "@/shared/constants/enums/activityRecurrence";
import { ActivityType } from "@/shared/constants/enums/activityType";

export interface ICreateCustomerActivityBody {
  description: string;
  type: ActivityType;
  scheduledAt: string;
  recurrence: ActivityRecurrence;
  employeeId: number;
  contractSupportId?: number;
}
