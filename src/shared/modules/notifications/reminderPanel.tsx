/* eslint-disable react-hooks/preserve-manual-memoization */
/* eslint-disable react-hooks/set-state-in-effect */
import { useTabCtx } from "@/app/providers/tabProvider/hooks";
import {
  EmployeeRoutes,
  EmployeeRoutesLabel,
} from "@/app/routes/privateRoutes/employee/types";
import { useAppSelector } from "@/app/store/hooks/useAppSelector";
import { ICONS } from "@/shared/constants/icons";
import { getUserNotificationById } from "@/shared/services";
import { BadgeUI } from "@/shared/ui/badgeUI";

import {
  HubConnection,
  HubConnectionBuilder,
  LogLevel,
} from "@microsoft/signalr";
import { Alert, Menu, Pagination, Snackbar } from "@mui/material";
import moment from "jalali-moment";
import { MouseEvent, useCallback, useEffect, useRef, useState } from "react";
import { getUserNotifications } from "./services";
import { Notification } from "./interface";

export default function ReminderPanel() {
  const {
    handlers: { onNavigate },
  } = useTabCtx();

  const [notifications, setNotifications] = useState<Notification[]>([]);
  const [isConnected, setIsConnected] = useState<boolean>(false);
  const [currentPage, setCurrentPage] = useState<number>(1);
  const [totalPages, setTotalPages] = useState<number>(1);
  const [pageSize, setPageSize] = useState<number>(50);
  const [totalCount, setTotalCount] = useState<number>(1);
  const [unSeenCount, setUnSeenCount] = useState<number>(1);
  const [anchorEl, setAnchorEl] = useState<null | HTMLElement>(null);
  const [incomingNotification, setIncomingNotification] =
    useState<Notification | null>(null);

  const connectionRef = useRef<HubConnection | null>(null);

  const BASE_URL = import.meta.env.VITE_REACT_APP_BASE_URL;

  const { userInfo } = useAppSelector((s) => s.user);
  const userId = userInfo?.userId;

  const notifOnClickHandler = (notif: Notification) => {
    const type = String(notif.type ?? "");
    const targetId = String(notif.customId);

    getUserNotificationById(notif.id!);

    if (type.includes("سرنخ") || type === "1") {
      const path = EmployeeRoutes.SalesProspectDetails.replace(
        ":salesProspectId",
        targetId,
      );

      onNavigate({
        title: EmployeeRoutesLabel[EmployeeRoutes.SalesProspectDetails],
        path,
      });
      return;
    }

    if (type.includes("فرصت") || type === "2") {
      const path = EmployeeRoutes.SalesOpportunityDetails.replace(
        ":id",
        targetId,
      );

      onNavigate({
        title: EmployeeRoutesLabel[EmployeeRoutes.SalesOpportunityDetails],
        path,
      });
      return;
    }

    const path = EmployeeRoutes.CustomerDetails.replace(
      ":customerId",
      targetId,
    );

    onNavigate({
      title: EmployeeRoutesLabel[EmployeeRoutes.CustomerDetails],
      path,
    });
  };

  const loadNotifications = useCallback(
    async (page: number): Promise<void> => {
      try {
        const response = await getUserNotifications(userId!, page, pageSize);

        // console.log("response", response);

        setNotifications(response.data.list || []);
        setCurrentPage(response.data.pagination.pageNumber);
        setTotalPages(response.data?.pagination.totalPages);
        setPageSize(response.data.pagination.pageSize);
        setTotalCount(response.data.pagination.totalCount);
        setUnSeenCount(response.data.extraData.unSeenCount);
      } catch (err: unknown) {
        const error = err as Error;
        console.log(`❌ خطا لود: ${error.message}`);
      }
    },
    [userId, pageSize, setNotifications],
  );

  // connect to signalR
  const connect = useCallback(async (): Promise<void> => {
    if (!userId) {
      return;
    }

    try {
      const newConnection = new HubConnectionBuilder()
        .withUrl(`${BASE_URL}userNotificationHub`, {
          withCredentials: false,
        })
        .configureLogging(LogLevel.Information)
        .build();

      newConnection.on("ReceiveNotification", (notification: Notification) => {
        setIncomingNotification(notification);
        setNotifications((prev) => {
          const exists = prev.some((n) => n.id === notification.id);
          if (exists) {
            return prev;
          }
          setTotalCount((prev) => prev + 1);
          return [notification, ...prev];
        });

        const audio = new Audio(
          "data:audio/wav;base64,UklGRnoGAABXQVZFZm10IBAAAAABAAEAQB8AAEAfAAABAAgAZGF0YQoGAACBhYqFbF1fdJivrJBhNjVgodDbq2EcBj+a2/LDciUFLIHO8tiJNwgZaLvt559NEAxQp+PwtmMcBj+a2/LDciUFLIHO8tiJNwgZaLvt559N",
        );
        audio.play().catch(() => {});
      });

      await newConnection.start();
      await newConnection.invoke("RegisterUser", userId.toString());

      connectionRef.current = newConnection;
      setIsConnected(true);
      await loadNotifications(currentPage);
    } catch (err: unknown) {
      const error = err as Error;
      console.log(`خطا اتصال: ${error.message}`);
    }
  }, [userId, loadNotifications, totalCount]);

  const open = Boolean(anchorEl);
  const handleClose = () => {
    setAnchorEl(null);
  };

  const handleClick = (event: MouseEvent<HTMLElement>) => {
    setAnchorEl(event.currentTarget);
  };

  const handleIncomingNotificationClick = async () => {
    if (!incomingNotification) return;

    setIncomingNotification(null);
    await notifOnClickHandler(incomingNotification);
  };

  useEffect(() => {
    if (!isConnected) return;

    const interval = setInterval(() => {
      loadNotifications(currentPage);
    }, 30000);

    return () => clearInterval(interval);
  }, [isConnected]);

  useEffect(() => {
    loadNotifications(currentPage);
  }, [loadNotifications]);

  useEffect(() => {
    connect();
  }, []);

  const unseenNotifications = notifications.filter(
    (item) => item.isSeen === false,
  );

  return (
    <div>
      <Snackbar
        open={Boolean(incomingNotification)}
        autoHideDuration={8000}
        onClose={() => setIncomingNotification(null)}
        anchorOrigin={{ vertical: "bottom", horizontal: "left" }}
      >
        <Alert
          onClose={() => setIncomingNotification(null)}
          onClick={handleIncomingNotificationClick}
          severity="info"
          variant="filled"
          className="!cursor-pointer !min-w-[320px] bg-primary-darker!"
        >
          <div className="flex flex-col gap-1">
            <span className="font-semibold">
              {incomingNotification?.title || "یادآوری فعالیت مشتری"}
            </span>
            {incomingNotification?.description && (
              <span className="text-sm">
                {incomingNotification.description}
              </span>
            )}
          </div>
        </Alert>
      </Snackbar>

      <Menu
        anchorEl={anchorEl}
        open={open}
        onClose={handleClose}
        slotProps={{
          paper: {
            className: "!min-w-[200px]",
          },
        }}
      >
        <div className="w-96 flex flex-col items-center justify-center gap-4 p-2">
          {/* Notifications */}
          <div className="min-h-[700px] overflow-auto w-full">
            {unseenNotifications.length === 0 ? (
              <div className="text-center py-6 text-gray-500 bg-gray-50 rounded-lg border border-gray-200">
                {isConnected
                  ? "اعلان جدیدی ندارید"
                  : "در حال بارگذاری اعلان‌ها..."}
              </div>
            ) : (
              unseenNotifications.map((notif, index) => (
                <div
                  onClick={() => notifOnClickHandler(notif)}
                  key={notif.id ?? index}
                  role="alert"
                  aria-label={`اعلان: ${notif.title}`}
                  className={`
                      transition-all duration-300 rounded-md border shadow-sm my-2 h-full
                      bg-primary/10 border-primary
                      ${index === 0 ? "animate-fade-in" : ""}
                    `}
                >
                  <div className="flex flex-col items-end justify-between gap-2 cursor-pointer hover:bg-primary/20 p-2 rounded-md transition-all duration-300">
                    <span className="text-xs text-orange-400">
                      ({moment(notif.createDate).format("jYYYY/jMM/jDD")})
                    </span>

                    <div className="w-full flex items-start justify-between gap-2">
                      {notif.type === 0 ? (
                        <ICONS.Admin size={17} color="blue" />
                      ) : (
                        <div className="border rounded-full p-1 border-primary-dark">
                          <ICONS.Call size={13} color="green" />
                        </div>
                      )}

                      <span className="font-medium text-xs">{notif.title}</span>
                    </div>

                    <div className="w-full flex justify-between items-center border-b border-b-gray-300 pb-5">
                      <span className="text-xs text-gray-500">
                        ({notif.type})
                      </span>
                    </div>

                    <div className="w-full flex justify-center items-center text-gray-500 text-xs">
                      {notif?.userFullName}
                    </div>
                  </div>
                </div>
              ))
            )}
          </div>

          {/* Show All */}
          {unseenNotifications?.length > 0 && (
            <div className="text-sm underline text-primary-dark">
              <button
                type="button"
                className="cursor-pointer hover:underline"
                onClick={() => {
                  const path = EmployeeRoutes.NotificationsAndRemindersListPage;
                  onNavigate({
                    title:
                      EmployeeRoutesLabel[
                        EmployeeRoutes.NotificationsAndRemindersListPage
                      ],
                    path,
                  });
                }}
              >
                نمایش همه
              </button>
            </div>
          )}

          <Pagination
            count={totalPages}
            page={currentPage}
            onChange={(_e, value) => loadNotifications(value)}
            color="primary"
            shape="rounded"
          />
        </div>
      </Menu>

      <div
        className="bg-white p-2.5 rounded-full cursor-pointer relative"
        onClick={(e) => {
          handleClick(e);
        }}
      >
        <ICONS.Notification className="size-5 text-green-600" />
        {unSeenCount > 0 && (
          <BadgeUI
            label={<span className="text-xs">{unSeenCount}</span>}
            varriant="red"
            className="absolute -top-2 -right-2 rounded-full size-5.5 flex justify-center items-center"
          />
        )}
      </div>
    </div>
  );
}
