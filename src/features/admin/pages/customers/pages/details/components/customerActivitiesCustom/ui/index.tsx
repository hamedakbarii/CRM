import { cn } from "@/shared/lib";

import { CustomerActivitiesProvider } from "./context";
import { Actions } from "./components/actions";
import { Table } from "./components/table";
import { ActivityType } from "@/shared/constants/enums/activityType";

interface CustomerActivitiesCustomProps {
  customerId?: number;
  employeeId?: number;
  type?: ActivityType;
  title: string;
  className?: string;
}

const CustomerActivitiesCustom = ({
  customerId,
  employeeId,
  type,
  title,
  className,
}: CustomerActivitiesCustomProps) => {
  return (
    <CustomerActivitiesProvider
      customerId={customerId}
      employeeId={employeeId}
      type={type}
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
