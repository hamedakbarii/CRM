import MuiTable, { IColumn } from "@/shared/ui/table/muiTable";
import { useSalesProspectActivitiesCtx } from "../ui/context/hooks";
import { useEffect } from "react";

interface INotes {
  list: {
    title: string;
    message: string;
    employeeId: string;
    dateOfCompletion: string;
    endDate: string;
    reminderDate: string;
    activityType: string;
    activityTitle: string;
  }[];
}

export const Table = ({ data }: { data: any }) => {
  const {
    states: { selectedActivity },
    actions: { setSelectedActivity },
  } = useSalesProspectActivitiesCtx();

  const columns: IColumn<INotes["list"][number]>[] = [
    {
      key: "title",
      dataIndex: "title",
      title: "عنوان",
    },
    {
      key: "message",
      dataIndex: "message",
      title: "پیام",
    },
    {
      key: "employeeId",
      dataIndex: "employeeId",
      title: "کارمند",
    },
    {
      key: "dateOfCompletion",
      dataIndex: "dateOfCompletion",
      title: "تاریخ تکمیل",
    },
    {
      key: "endDate",
      dataIndex: "endDate",
      title: "تاریخ اتمام",
    },
    {
      key: "reminderDate",
      dataIndex: "reminderDate",
      title: "تاریخ یادآوری",
    },
    {
      key: "activityType",
      dataIndex: "activityType",
      title: "نوع فعالیت",
    },
    {
      key: "activityTitle",
      dataIndex: "activityTitle",
      title: "عنوان فعالیت",
    },
  ];

  useEffect(() => {
    console.log("SelectedActivity", selectedActivity);
  }, [setSelectedActivity]);

  return (
    <div className="h-full">
      <MuiTable
        // loading={isLoading}
        rowKey="title"
        columns={columns}
        // selectedRow={selectedCustomerNote}
        data={data?.activity ?? []}
        // pageNumber={salesProspectActivitiesList?.pagination.pageNumber}
        // totalPages={salesProspectActivitiesList?.pagination.totalPages}
        // totalCount={salesProspectActivitiesList?.pagination.totalCount}
        // pageSize={salesProspectActivitiesList?.pagination.pageSize}
        onClick={setSelectedActivity}
        // onPaginationLoad={(pn, ps) => {
        //   setPageNumber(pn + 1);
        //   setPageSize(ps);
        // }}
      />
    </div>
  );
};
