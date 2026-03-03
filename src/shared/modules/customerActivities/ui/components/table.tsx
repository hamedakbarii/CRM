import { useEffect } from "react";
import { ToShamsiDate } from "@/shared/lib/helper/dateTimeHelper";

import MuiTable from "@/shared/ui/table/muiTable";
import { PopoverCol } from "@/shared/ui/popoverCol";

import { useCustomerActivitiesCtx } from "../context/hooks";

import { IColumn } from "@/shared/ui/table/muiTable";
import { IGetCustomerActivitiesResponse } from "../../services/models/getCustomerActivities";
import {
  ActivityType,
  ActivityTypeLabel,
} from "@/shared/constants/enums/activityType";
import {
  ActivityRecurrence,
  ActivityRecurrenceLabel,
} from "@/shared/constants/enums/activityRecurrence";
import { TooltipUI } from "@/shared/ui/tooltipUI";
import { ICONS } from "@/shared/constants/icons";
import { BadgeUI } from "@/shared/ui/badgeUI";

export const Table = () => {
  const {
    states: {
      isLoading,
      customerActivitiesList,
      selectedCustomerActivity,
      pageNumber,
      pageSize,
    },
    actions: { setPageNumber, setPageSize, setSelectedCustomerActivity },
    handlers: { getCustomerActivitiesList },
  } = useCustomerActivitiesCtx();

  useEffect(() => {
    getCustomerActivitiesList({});
  }, [pageNumber, pageSize]);

  const columns: IColumn<IGetCustomerActivitiesResponse["list"][number]>[] = [
    {
      key: "employeeFullName",
      dataIndex: "employeeFullName",
      title: "نام کارمند",
    },
    {
      key: "customerFullName",
      dataIndex: "customerFullName",
      title: "نام مشتری",
    },
    {
      key: "scheduledAt",
      dataIndex: "scheduledAt",
      title: "تاریخ انجام",
      render: (v) => ToShamsiDate(v),
    },
    {
      key: "type",
      dataIndex: "type",
      title: "نوع فعالیت",
      render: (v: ActivityType) => ActivityTypeLabel[v],
    },
    {
      key: "recurrence",
      dataIndex: "recurrence",
      title: "تکرار فعالیت",
      render: (v: ActivityRecurrence) => ActivityRecurrenceLabel[v],
    },
    {
      key: "contractSupport",
      dataIndex: "contractSupport",
      title: "قرارداد",
      render: (v) => (
        <div className="flex items-center justify-center gap-1.5">
          <span>{v.contractName}</span>
          <TooltipUI
            title={
              <div className="space-y-1 py-1 px-0.5">
                <div className="flex items-center gap-1.5">
                  <span className="font-semibold">بازه قرارداد:</span>
                  <span>{`${ToShamsiDate(v.startDate)} - ${ToShamsiDate(
                    v.endDate
                  )}`}</span>
                </div>
                <div className="flex items-center gap-1.5">
                  <span className="font-semibold">وضعیت:</span>
                  <BadgeUI
                    label={v.isActive ? "فعال" : "غیرفعال"}
                    varriant={v.isActive ? "success" : "error"}
                  />
                </div>
              </div>
            }
          >
            <ICONS.MoreInfo className="size-4.5" />
          </TooltipUI>
        </div>
      ),
    },
    {
      key: "description",
      dataIndex: "description",
      title: "توضیحات",
      render: (v) => <PopoverCol title={v} maxLengthValue={50} />,
    },
  ];

  return (
    <div className="h-full">
      <MuiTable
        loading={isLoading}
        rowKey="customerActivityId"
        columns={columns}
        selectedRow={selectedCustomerActivity}
        data={customerActivitiesList?.list ?? []}
        pageNumber={customerActivitiesList?.pagination.pageNumber}
        totalPages={customerActivitiesList?.pagination.totalPages}
        totalCount={customerActivitiesList?.pagination.totalCount}
        pageSize={customerActivitiesList?.pagination.pageSize}
        onClick={setSelectedCustomerActivity}
        onPaginationLoad={(pn, ps) => {
          setPageNumber(pn + 1);
          setPageSize(ps);
        }}
      />
    </div>
  );
};
