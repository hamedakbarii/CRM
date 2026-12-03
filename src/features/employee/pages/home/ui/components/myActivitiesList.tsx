import { useTabCtx } from "@/app/providers/tabProvider/hooks";
import {
  EmployeeRoutes,
  EmployeeRoutesLabel,
} from "@/app/routes/privateRoutes/employee/types";
import { ICONS } from "@/shared/constants/icons";
import { IGetCustomerActivitiesResponse } from "@/shared/modules/customerActivities/services/models/getCustomerActivities";
import { useCustomerActivitiesCtx } from "@/shared/modules/customerActivities/ui/context/hooks";
import { ButtonUI } from "@/shared/ui/buttonUI";
import { Card } from "@/shared/ui/card";
import { PopoverCol } from "@/shared/ui/popoverCol";
import MuiTable, { IColumn } from "@/shared/ui/table/muiTable";
import { TooltipUI } from "@/shared/ui/tooltipUI";
import { ShowAllButton } from "@/shared/ui/showAllButton";
import { toPersianDigits } from "@/shared/lib/helper/dateTimeHelper";
import { useEffect } from "react";
import { useNavigate } from "react-router-dom";

export default function MyActivitiesList() {
  const navigate = useNavigate();

  const {
    states: { tabItems },
    handlers: { onNavigate },
  } = useTabCtx();

  const {
    states: { isLoading, customerActivitiesList },
    // actions: { setSelectedCustomerActivity, setActions },
    handlers: { getCustomerActivitiesList },
  } = useCustomerActivitiesCtx();

  useEffect(() => {
    getCustomerActivitiesList({});
  }, []);

  const navigateHandler = (
    record: IGetCustomerActivitiesResponse["list"][number] & {
      recordType?: { key: number; label: string };
      customerId?: number;
    },
  ) => {
    const recordTypeKey = record.recordType?.key;

    if (recordTypeKey === 1) {
      const path = EmployeeRoutes.SalesProspectDetails.replace(
        ":salesProspectId",
        String(record.id),
      );

      onNavigate({
        title: EmployeeRoutesLabel[EmployeeRoutes.SalesProspectDetails],
        path,
      });
      return;
    }

    if (recordTypeKey === 2) {
      const path = EmployeeRoutes.SalesOpportunityDetails.replace(
        ":id",
        String(record.recordTypeId),
      );

      onNavigate({
        title: EmployeeRoutesLabel[EmployeeRoutes.SalesOpportunityDetails],
        path,
      });
      return;
    }

    if (recordTypeKey === 3) {
      const path = EmployeeRoutes.CustomerDetails.replace(
        ":customerId",
        String(record.recordTypeId),
      );

      onNavigate({
        title: EmployeeRoutesLabel[EmployeeRoutes.CustomerDetails],
        path: `${path}#customer-activities`,
      });
    }
  };

  const columns: IColumn<IGetCustomerActivitiesResponse["list"][number]>[] = [
    {
      key: "title",
      dataIndex: "title",
      title: "عنوان",
      width: 50,
      render: (v) => (
        <button type="button">
          <PopoverCol title={v} maxLengthValue={50} />
        </button>
      ),
    },
    {
      key: "recordTypeName",
      dataIndex: "recordTypeName",
      title: "مرتبط با...",
      width: 100,
      render: (v, r) => (
        <div
          className="flex hover:underline cursor-pointer text-primary-dark"
          onClick={() => navigateHandler(r)}
        >
          <span>{r?.recordType?.label}</span>
          <PopoverCol title={`(${v})`} maxLengthValue={25} />
        </div>
      ),
    },
  ];

  const handleShowAll = () => {
    const path = `${EmployeeRoutes.CustomerActivities}`;
    const exist = tabItems.find((t) => t.path === path);
    if (!exist) {
      onNavigate({
        title: `${EmployeeRoutesLabel[EmployeeRoutes.CustomerActivities]}`,
        path,
      });
    } else {
      navigate(path);
    }
  };

  const activitiesCount = customerActivitiesList?.list?.length ?? 0;

  return (
    <Card
      title={
        <span className="flex items-center gap-2">
          <span className="flex size-7 items-center justify-center rounded-lg bg-indigo-50 text-indigo-600">
            <ICONS.CalendarClock className="size-4" />
          </span>
          <span className="text-sm font-semibold text-gray-800">
            لیست فعالیت‌های امروز من
          </span>
          {activitiesCount > 0 && (
            <span className="rounded-full bg-gray-100 px-1.5 py-0.5 text-[10px] font-medium text-gray-500">
              {toPersianDigits(activitiesCount)}
            </span>
          )}
        </span>
      }
      className="w-full h-[360px] flex flex-col overflow-hidden bg-white shadow-sm"
      bodyClassName="flex min-h-0 flex-1 flex-col p-2"
      actions={
        <div>
          <TooltipUI title={"بازنشانی"} placement="bottom">
            <ButtonUI
              onClick={() => {
                getCustomerActivitiesList({});
              }}
              className="!min-w-fit !p-1.5 !bg-transparent disabled:!bg-gray-300/50 opacity-60 hover:opacity-100 !border !border-gray-300 !shadow-sm"
            >
              <ICONS.Refresh className="size-5 text-sky-600" />
            </ButtonUI>
          </TooltipUI>
        </div>
      }
    >
      <div className="dashboard-scroll relative min-h-0 flex-1 overflow-hidden">
        <MuiTable
          loading={isLoading}
          rowKey="id"
          columns={columns}
          data={customerActivitiesList?.list ?? []}
          showHeader={false}
          boxProps={{ className: "!min-h-0 border-gray-100" }}
        />
      </div>

      <ShowAllButton onClick={handleShowAll} />
    </Card>
  );
}
