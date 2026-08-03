import MuiTable, { IColumn } from "@/shared/ui/table/muiTable";
import { useSalesProspectActivitiesCtx } from "../context/hooks";
import { useEffect } from "react";
import { toPersianDigits } from "@/shared/lib/helper/dateTimeHelper";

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
      key: "description",
      dataIndex: "description",
      title: "توضیحات",
    },
    {
      key: "reminderHour",
      dataIndex: "reminderHour",
      title: "ساعت یادآوری",
      render: (v) => toPersianDigits(v),
    },
    {
      key: "reminderDate",
      dataIndex: "reminderDate",
      title: "تاریخ یادآوری",
      render: (v) => {
        if (!v) return "-";
        const date = new Date(v);
        return date.toLocaleDateString("fa-IR");
      },
    },
    {
      key: "employee",
      dataIndex: "employee",
      title: "کارمند",
      render: (v) => v?.employeeName || "-",
    },
    {
      key: "priorityLevel",
      dataIndex: "priorityLevel",
      title: "سطح اولویت",
      render: (v) => {
        switch (true) {
          case v?.key === 0:
            return "کم";
          case v?.key === 1:
            return "متوسط";
          case v?.key === 2:
            return "زیاد";
          case v?.key === 3:
            return "حیاتی";
          default:
            return "-";
        }
      },
    },
  ];

  useEffect(() => {
    console.log("SelectedActivity", selectedActivity);
  }, [setSelectedActivity]);

  useEffect(() => {
    console.log("data", data);
  }, [data]);

  return (
    <div className="h-full">
      <MuiTable
        // loading={isLoading}
        rowKey="title"
        columns={columns}
        data={data}
        onClick={setSelectedActivity}
      />
    </div>
  );
};
