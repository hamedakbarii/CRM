import { cn } from "@/shared/lib";
import { useCustomerActivitiesCtx } from "./context/hooks";
import { CustomerActivitiesProvider } from "./context";
import { Actions } from "./components/actions";
import { Table } from "./components/table";
import { ActivityType } from "@/shared/constants/enums/activityType";
import { ActivityStatus } from "@/shared/constants/enums/activityStatus";

interface CustomerActivitiesCustomProps {
  customerId?: number;
  employee?: {
    id: number;
    name: string;
  };
  type?: ActivityType;
  status?: ActivityStatus;
  title: string;
  className?: string;
  onActivityChange?: () => void;
}

const CustomerActivitiesCustom = ({
  customerId,
  employee,
  type,
  status,
  title,
  className,
  onActivityChange,
}: CustomerActivitiesCustomProps) => {
  return (
    <CustomerActivitiesProvider
      customerId={customerId}
      employee={employee}
      type={type}
      status={status}
      onActivityChange={onActivityChange}
    >
      <div className={cn("border border-gray-200 rounded-sm", className)}>
        <div className="flex justify-between items-center pl-4">
          <div className="flex items-center gap-2">
            <h1 className="p-3">{title}</h1>
            <Actions />
          </div>
          <ActivityDetail status={status} />
        </div>
        <hr className="text-gray-300" />
        <div className="p-2 h-5/6">
          <Table />
        </div>
      </div>
    </CustomerActivitiesProvider>
  );
};

const ActivityDetail = ({ status }: { status?: ActivityStatus }) => {
  const {
    states: { customerActivitiesList },
  } = useCustomerActivitiesCtx();

  // ✅ اصلاح: بررسی هم customerActivitiesList و هم extraData
  if (
    !customerActivitiesList ||
    !customerActivitiesList.extraData ||
    status === undefined
  ) {
    return null;
  }

  const { openCount, closeCount } = customerActivitiesList.extraData;

  if (status === ActivityStatus.Close) {
    return (
      <p className="text-xs sm:md">
         تعداد فعالیت انجام شده : {closeCount ?? 0}11111111111111
      </p>
    );
  }

  return (
    <p className="text-xs sm:md">
      تعداد فعالیت انجام نشده: {openCount ?? 0}
    </p>
  );
};

export default CustomerActivitiesCustom;