import { useState, useCallback, useEffect, useRef } from "react";
import {
  Menu,
  Pagination,
  Badge,
} from "@mui/material";
import {
  HubConnection,
  HubConnectionBuilder,
  LogLevel,
} from "@microsoft/signalr";
import { getUserDetail, getUserNotificationById } from "@/shared/services";
import { ICONS } from "@/shared/constants/icons";
import moment from "jalali-moment";

interface Notification {
  id?: number;
  title: string;
  description?: string;
  createDate: string;
  isSeen: boolean;
  customId: number;
}

interface ApiResponse {
  data: {
    list: Notification[];
    pagination: {
      pageNumber: number;
      pageSize: number;
      totalCount: number;
      totalPages: number;
    };
    extraData: {
      unSeenCount: number;
    };
  };
}

export const Notifications = () => {
  const [notifications, setNotifications] = useState<Notification[]>([]);
  const [userId, setUserId] = useState<number | undefined>();
  const [isConnected, setIsConnected] = useState<boolean>(false);
  const connectionRef = useRef<HubConnection | null>(null);
  
  const [currentPage, setCurrentPage] = useState<number>(1);
  const [totalPages, setTotalPages] = useState<number>(1);
  const [pageSize] = useState<number>(50);
  const [unSeenCount, setUnSeenCount] = useState<number>(0);
  
  const [anchorEl, setAnchorEl] = useState<null | HTMLElement>(null);
  const open = Boolean(anchorEl);

  const BASE_URL_API = import.meta.env.VITE_REACT_APP_API_BASE_URL;
  const BASE_URL = import.meta.env.VITE_REACT_APP_BASE_URL;

  // Load notifications
  const loadNotifications = useCallback(
    async (page: number): Promise<void> => {
      if (!userId) return;
      
      try {
        const response = await fetch(
          `${BASE_URL_API}V1/UserNotification?userId=${userId}&pageNumber=${page}&pageSize=${pageSize}`
        );
        
        if (!response.ok) {
          throw new Error(`HTTP ${response.status}: ${response.statusText}`);
        }
        
        const result: ApiResponse = await response.json();
        
        setNotifications(result.data.list || []);
        setCurrentPage(result.data.pagination.pageNumber);
        setTotalPages(result.data.pagination.totalPages);
        setUnSeenCount(result.data.extraData.unSeenCount);
      } catch (err: unknown) {
        const error = err as Error;
        console.log(`❌ خطا لود: ${error.message}`);
      }
    },
    [userId, pageSize]
  );

  // Connect to SignalR
  const connect = useCallback(async (): Promise<void> => {
    if (!userId) return;

    try {
      const newConnection = new HubConnectionBuilder()
        .withUrl(`${BASE_URL}userNotificationHub`, {
          withCredentials: false,
        })
        .configureLogging(LogLevel.Information)
        .build();

      newConnection.on(
        "ReceiveNotification",
        (notification: Notification) => {
          setNotifications((prev) => {
            const exists = prev.some((n) => n.id === notification.id);
            if (exists) return prev;
            
            setUnSeenCount((prev) => prev + 1);
            
            return [notification, ...prev];
          });

          const audio = new Audio(
            "data:audio/wav;base64,UklGRnoGAABXQVZFZm10IBAAAAABAAEAQB8AAEAfAAABAAgAZGF0YQoGAACBhYqFbF1fdJivrJBhNjVgodDbq2EcBj+a2/LDciUFLIHO8tiJNwgZaLvt559NEAxQp+PwtmMcBj+a2/LDciUFLIHO8tiJNwgZaLvt559N"
          );
          audio.play().catch(() => {});
        }
      );

      await newConnection.start();
      await newConnection.invoke("RegisterUser", userId.toString());
      
      connectionRef.current = newConnection;
      setIsConnected(true);
      await loadNotifications(currentPage);
    } catch (err: unknown) {
      const error = err as Error;
      console.log(`خطا اتصال: ${error.message}`);
    }
  }, [userId, loadNotifications, currentPage]);

  // Get user ID on mount
  useEffect(() => {
    getUserDetail().then((result) => {
      setUserId(result?.data?.userId);
    });
  }, []);

  // Connect when userId is available
  useEffect(() => {
    if (userId && !isConnected) {
      connect();
    }
  }, [userId, isConnected, connect]);

  // Reload notifications periodically
  useEffect(() => {
    if (!isConnected) return;
    
    const interval = setInterval(() => {
      loadNotifications(currentPage);
    }, 30000);
    
    return () => clearInterval(interval);
  }, [isConnected, loadNotifications, currentPage]);

  // Load notifications when connection is established
  useEffect(() => {
    if (isConnected) {
      loadNotifications(currentPage);
    }
  }, [isConnected, loadNotifications]);

  // Handle notification click
  const notifOnClickHandler = async (notif: Notification) => {
    if (!notif.id) return;
    
    try {
      await getUserNotificationById(notif.id);
    } catch (error) {
      console.error("Error fetching notification:", error);
    }
  };

  // Menu handlers
  const handleClose = () => {
    setAnchorEl(null);
  };

  const handleClick = (event: React.MouseEvent<HTMLElement>) => {
    setAnchorEl(event.currentTarget);
  };

  // Cleanup connection on unmount
  useEffect(() => {
    return () => {
      if (connectionRef.current) {
        connectionRef.current.stop();
      }
    };
  }, []);

  return (
    <>
      <div
        className="bg-white p-2.5 rounded-full cursor-pointer relative"
        onClick={handleClick}
      >
        <ICONS.Notification className="size-5 text-green-600" />
       {unSeenCount > 0 && (
            <Badge
                badgeContent={<span className="text-xs">{unSeenCount}</span>}
                color="error"
                className="absolute -top-3 -right-3 rounded-full size-7 flex justify-center items-center"
            />
)}
      </div>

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
          <div className="max-h-96 overflow-auto w-full">
            {notifications.length === 0 ? (
              <div className="text-center py-6 text-gray-500 bg-gray-50 rounded-lg border border-gray-200">
                {isConnected
                  ? "اعلان جدیدی ندارید"
                  : "در حال بارگذاری اعلان‌ها..."}
              </div>
            ) : (
              notifications.map((notif, index) => (
                <div
                  onClick={() => notifOnClickHandler(notif)}
                  key={notif.id ?? index}
                  role="alert"
                  aria-label={`اعلان: ${notif.title}`}
                  className={`
                    transition-all duration-300 rounded-md border shadow-sm my-2 cursor-pointer hover:bg-gray-50
                    ${
                      !notif.isSeen
                        ? "bg-blue-50 border-blue-300"
                        : "bg-white border-gray-200"
                    }
                    ${index === 0 ? "animate-fade-in" : ""}
                  `}
                >
                  <div className="flex items-center justify-between gap-2 p-2 rounded-md transition-all duration-300">
                    <span className="font-medium text-sm">{notif.title}</span>
                    <span className="text-xs text-gray-400 whitespace-nowrap">
                      ({moment(notif.createDate).format("jYYYY/jMM/jDD")})
                    </span>
                  </div>
                  {notif.description && (
                    <p className="px-2 pb-2 text-xs text-gray-600 truncate">
                      {notif.description}
                    </p>
                  )}
                </div>
              ))
            )}
          </div>

          {totalPages > 1 && (
            <Pagination
              count={totalPages}
              page={currentPage}
              onChange={(_, value) => loadNotifications(value)}
              color="primary"
              shape="rounded"
              size="small"
            />
          )}
        </div>
      </Menu>
    </>
  );
};

export default Notifications;