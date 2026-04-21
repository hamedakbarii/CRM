import { useAppSelector } from "@/app/store/hooks/useAppSelector";
import { ICONS } from "@/shared/constants/icons";
import { EditCustomerActivity } from "@/shared/modules/customerActivities/ui/components/editCustomerActivity";
import { useCustomerActivitiesCtx } from "@/shared/modules/customerActivities/ui/context/hooks";
import { getUserDetail, getUserNotificationById } from "@/shared/services";
import { BadgeUI } from "@/shared/ui/badgeUI";
import { HubConnection, HubConnectionBuilder, LogLevel } from "@microsoft/signalr";
import { Menu, Pagination } from "@mui/material";
import moment from "jalali-moment";
import { MouseEvent, useCallback, useEffect, useRef, useState } from "react";

interface Notification {
    id?: number;
    title: string;
    description?: string;
    createDate: string;
    isSeen: boolean;
    customId: number;
    type: number;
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

export default function ReminderPanel() {
    const {
        handlers: { getCustomerActivityById },
    } = useCustomerActivitiesCtx();

    const [notifications, setNotifications] = useState<Notification[]>([]);
    const [userId, setUserId] = useState<number | undefined>(1073);
    const [isConnected, setIsConnected] = useState<boolean>(false);
    const [currentPage, setCurrentPage] = useState<number>(1);
    const [totalPages, setTotalPages] = useState<number>(1);
    const [pageSize, setPageSize] = useState<number>(50);
    const [totalCount, setTotalCount] = useState<number>(1);
    const [unSeenCount, setUnSeenCount] = useState<number>(1);
    const [notifId, setNotifId] = useState<number>();
    const [isEditModalOpen, setIsEditModalOpen] = useState<boolean>(false);
    const [anchorEl, setAnchorEl] = useState<null | HTMLElement>(null);

    const connectionRef = useRef<HubConnection | null>(null);

    const { userInfo } = useAppSelector((s) => s.user);

    const BASE_URL_API = import.meta.env.VITE_REACT_APP_API_BASE_URL;
    const BASE_URL = import.meta.env.VITE_REACT_APP_BASE_URL;

    const notifOnClickHandler = async (notif) => {
        setNotifId(notif.customId);
        try {
            const notificationDetails = await getUserNotificationById(notif.id);
            setIsEditModalOpen(true);
            loadNotifications(currentPage);
            console.log("Notification details:", notificationDetails);
        } catch (error) {
            console.error("Error fetching notification:", error);
        }
    };

    const loadNotifications = useCallback(
        async (page: number): Promise<void> => {
            try {
                const response = await fetch(
                    `${BASE_URL_API}V1/UserNotification?userId=${userId}&pageNumber=${page}&pageSize=${pageSize}`
                );

                if (!response.ok) {
                    throw new Error(`HTTP ${response.status}: ${response.statusText}`);
                }

                const result: ApiResponse = await response.json();
                console.log(result.data);

                setNotifications(result.data.list || []);
                setCurrentPage(result.data.pagination.pageNumber);
                setTotalPages(result.data?.pagination.totalPages);
                setPageSize(result.data.pagination.pageSize);
                setTotalCount(result.data.pagination.totalCount);
                setUnSeenCount(result.data.extraData.unSeenCount);
            } catch (err: unknown) {
                const error = err as Error;
                console.log(`❌ خطا لود: ${error.message}`);
            }
        },
        [userId, pageSize, setNotifications]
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
                setNotifications((prev) => {
                    const exists = prev.some((n) => n.id === notification.id);
                    if (exists) {
                        return prev;
                    }
                    setTotalCount((prev) => prev + 1);
                    return [notification, ...prev];
                });

                const audio = new Audio(
                    "data:audio/wav;base64,UklGRnoGAABXQVZFZm10IBAAAAABAAEAQB8AAEAfAAABAAgAZGF0YQoGAACBhYqFbF1fdJivrJBhNjVgodDbq2EcBj+a2/LDciUFLIHO8tiJNwgZaLvt559NEAxQp+PwtmMcBj+a2/LDciUFLIHO8tiJNwgZaLvt559N"
                );
                audio.play().catch(() => { });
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
    }, [userId, loadNotifications, setTotalCount]);

    const open = Boolean(anchorEl);
    const handleClose = () => {
        setAnchorEl(null);
    };

    const handleClick = (event: MouseEvent<HTMLElement>) => {
        setAnchorEl(event.currentTarget);
    };

    // set userId
    useEffect(() => {
        getUserDetail().then((result) => {
            setUserId(result?.data?.userId);
        });
    }, []);

    useEffect(() => {
        if (!isConnected) return;

        const interval = setInterval(() => {
            loadNotifications(currentPage);
        }, 30000);

        return () => clearInterval(interval);
    }, [isConnected, loadNotifications]);

    useEffect(() => {
        loadNotifications(currentPage);
    }, [loadNotifications]);

    useEffect(() => {
        connect();
    }, [totalCount]);

    useEffect(() => {
        const fetchActivity = async () => {
            if (notifId) {
                try {
                    getCustomerActivityById(notifId);
                    setIsEditModalOpen(true);
                } catch (error) {
                    console.error("خطا در دریافت اطلاعات فعالیت:", error);
                }
            }
        };
        fetchActivity();
    }, [notifId]);

    return (
        <div>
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
                      transition-all duration-300 rounded-md border shadow-sm my-2
                      ${!notif.isSeen ? "bg-primary/10 border-primary" : "bg-white"}
                      ${index === 0 ? "animate-fade-in" : ""}
                    `}
                                >
                                    <div className="flex items-center justify-between gap-2 cursor-pointer hover:bg-primary/20 p-2 rounded-md transition-all duration-300">
                                        <div className="flex items-center gap-1">
                                            {notif.type === 0 ? <ICONS.Admin size={17} color="blue" /> : <ICONS.Call size={15} color="green" />}
                                            <span className="font-medium">{notif.title}</span>
                                        </div>
                                        <span className="text-xs text-gray-400">
                                            ({moment(notif.createDate).format("jYYYY/jMM/jDD")})
                                        </span>
                                    </div>
                                </div>
                            ))
                        )}
                    </div>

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
                        className="absolute -top-3 -right-3 rounded-full size-7 flex justify-center items-center"
                    />
                )}
            </div>

            {isEditModalOpen && (
                <EditCustomerActivity
                    onClose={() => {
                        setIsEditModalOpen(false);
                        setNotifId(undefined);
                    }}
                    employeeId={userInfo?.employeeId ?? undefined}
                />

            )}
        </div>
    )
}
