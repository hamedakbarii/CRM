import { cn } from "@/shared/lib";

import { CustomerActivitiesProvider } from "./context";
import { Actions } from "./components/actions";
import { Table } from "./components/table";
import { ActivityType } from "@/shared/constants/enums/activityType";
import { ActivityStatus } from "@/shared/constants/enums/activityStatus";

interface CustomerActivitiesCustomProps {
  customerId?: number;
  employeeId?: number;
  type?: ActivityType;
  status?: ActivityStatus;
  title: string;
  className?: string;
}

const CustomerActivitiesCustom = ({
  customerId,
  employeeId,
  type,
  status,
  title,
  className,
}: CustomerActivitiesCustomProps) => {
  return (
    <CustomerActivitiesProvider
      customerId={customerId}
      employeeId={employeeId}
      type={type}
      status={status}
    >
      <div className={cn("border border-gray-200 rounded-sm", className)}>
        <div className="flex items-center gap-2">
          <h1 className="p-3">{title}</h1>
          <Actions />
        </div>
        <hr className="text-gray-300" />
        <div className="p-2 h-5/6">
          <Table />
        </div>
      </div>
    </CustomerActivitiesProvider>
  );
};

export default CustomerActivitiesCustom;
