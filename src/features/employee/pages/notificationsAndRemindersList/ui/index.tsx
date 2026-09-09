/* eslint-disable react-hooks/set-state-in-effect */
import { useAppSelector } from "@/app/store/hooks/useAppSelector";
import { Notification } from "@/shared/modules/notifications/interface";
import MuiTable, { IColumn } from "@/shared/ui/table/muiTable";
import { useEffect, useMemo, useState } from "react";
import moment from "jalali-moment";

type NotificationMode = "notifications" | "reminders";

export default function NotificationsAndRemindersListPage() {
  const [notifications, setNotifications] = useState<Notification[]>([]);
  const [mode, setMode] = useState<NotificationMode>("notifications");

  const BASE_URL_API = import.meta.env.VITE_REACT_APP_API_BASE_URL;
  const { userInfo } = useAppSelector((s) => s.user);
  const userId = userInfo?.userId;

  const fetchData = async () => {
    if (!userId) return;

    try {
      const response = await fetch(
        `${BASE_URL_API}V1/UserNotification?userId=${userId}&IsToday=false&pageNumber=1&pageSize=100`,
      );

      if (!response.ok) {
        throw new Error(`HTTP ${response.status}: ${response.statusText}`);
      }

      const result = await response.json();
      const list = Array.isArray(result?.data?.list) ? result.data.list : [];

      setNotifications(list);
    } catch (err) {
      console.log("ERROR_IN_GETTING_NOTIFICATIONS", err);
    }
  };

  useEffect(() => {
    fetchData();
  }, [userId]);

  const notificationColumns: IColumn<Notification>[] = [
    {
      key: "title",
      dataIndex: "title",
      title: "عنوان",
      width: 180,
      render: (v) => v || "-",
    },
    {
      key: "description",
      dataIndex: "description",
      title: "توضیح",
      width: 220,
      render: (v) => v || "-",
    },
    {
      key: "createDate",
      dataIndex: "createDate",
      title: "تاریخ",
      width: 160,
      render: (v) => (v ? moment(v).format("jYYYY/jMM/jDD") : "-"),
    },
  ];

  const reminderColumns: IColumn<Notification>[] = [
    {
      key: "title",
      dataIndex: "title",
      title: "عنوان",
      width: 180,
      render: (v) => v || "-",
    },
    {
      key: "description",
      dataIndex: "description",
      title: "توضیح",
      width: 220,
      render: (v) => v || "-",
    },
    {
      key: "createDate",
      dataIndex: "createDate",
      title: "تاریخ",
      width: 160,
      render: (v) => (v ? moment(v).format("jYYYY/jMM/jDD") : "-"),
    },
  ];

  const notificationRows = useMemo(
    () => notifications.filter((item) => String(item.type).includes("یادداشت")),
    [notifications],
  );

  const reminderRows = useMemo(
    () =>
      notifications.filter((item) => !String(item.type).includes("یادداشت")),
    [notifications],
  );

  return (
    <div className="p-4 h-screen">
      {/* Radio Button */}
      <div className="flex items-center gap-4 mb-4">
        <label className="flex items-center gap-2 cursor-pointer">
          <input
            type="radio"
            name="notificationsOrReminders"
            checked={mode === "notifications"}
            onChange={() => setMode("notifications")}
          />
          <span>اعلان‌ها</span>
        </label>

        <label className="flex items-center gap-2 cursor-pointer">
          <input
            type="radio"
            name="notificationsOrReminders"
            checked={mode === "reminders"}
            onChange={() => setMode("reminders")}
          />
          <span>یادآوری‌ها</span>
        </label>
      </div>

      {/* Tables */}
      <div className="grid grid-cols-1 gap-4 min-h-[calc(100vh-180px)]">
        {mode === "notifications" ? (
          <MuiTable
            columns={notificationColumns}
            data={notificationRows}
            rowKey="id"
            showHeader
          />
        ) : (
          <MuiTable
            columns={reminderColumns}
            data={reminderRows}
            rowKey="id"
            showHeader
          />
        )}
      </div>
    </div>
  );
}
