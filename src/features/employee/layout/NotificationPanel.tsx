// NotificationPanel.tsx
import React, { useState, useEffect, useCallback, useRef } from 'react';
import { HubConnection, HubConnectionBuilder, LogLevel } from '@microsoft/signalr';

export interface Notification {
    id?: number;
    title: string;
    description?: string;
    createDate: string;
    isSeen: boolean;
}

export interface ApiResponse {
    data: {
        list: Notification[];
        pagination: {
            pageNumber: number;
            pageSize: number;
            totalCount: number;
            totalPages: number;
        }
    };
}

const NotificationPanel: React.FC<{ notifications: Notification[], setNotifications: React.Dispatch<React.SetStateAction<Notification[]>> }> = ({ notifications, setNotifications }) => {
    const [userId, setUserId] = useState<number>(1073);
    // const [notifications, setNotifications] = useState<Notification[]>([]);
    const [status, setStatus] = useState<string>('🔌 قطع');
    const [isConnected, setIsConnected] = useState<boolean>(false);
    const connectionRef = useRef<HubConnection | null>(null);

    // وضعیت پیجینیشن
    const [currentPage, setCurrentPage] = useState<number>(1);
    const [totalPages, setTotalPages] = useState<number>(1);
    const [pageSize, setPageSize] = useState<number>(50); // اندازه صفحه پیش‌فرض

    // لود اعلان‌ها
    const loadNotifications = useCallback(async (page: number): Promise<void> => {
        try {
            const response = await fetch(
                `http://109.230.206.175:1013/api/V1/UserNotification?userId=${userId}&pageNumber=1&pageSize=50`
            );

            if (!response.ok) {
                throw new Error(`HTTP ${response.status}: ${response.statusText}`);
            }

            const result: ApiResponse = await response.json();
            setNotifications(result.data.list || []);
            setCurrentPage(result.data.pagination.pageNumber);
            setTotalPages(result.data?.pagination.totalPages);
            setPageSize(result.data.pagination.pageSize);
            // setStatus(`✅ صفحه ${result.data.pagination.pageNumber}/${result.data.pagination.totalPages} لود شد`);
            console.log(result.data.pagination);

        } catch (err: unknown) {
            const error = err as Error;
            setStatus(`❌ خطا لود: ${error.message}`);
        }
    }, [userId, pageSize, setNotifications]);

    const connect = useCallback(async (): Promise<void> => {
        try {
            const newConnection = new HubConnectionBuilder()
                .withUrl('http://109.230.206.175:1013/userNotificationHub', {
                    withCredentials: false
                })
                .configureLogging(LogLevel.Information)
                .build();

            newConnection.on('ReceiveNotification', (notification: Notification) => {
                setNotifications(prev => [notification, ...prev]);
                setStatus(`🔔 اعلان جدید: ${notification.title}`);

                // پخش صدا
                const audio = new Audio(
                    'data:audio/wav;base64,UklGRnoGAABXQVZFZm10IBAAAAABAAEAQB8AAEAfAAABAAgAZGF0YQoGAACBhYqFbF1fdJivrJBhNjVgodDbq2EcBj+a2/LDciUFLIHO8tiJNwgZaLvt559NEAxQp+PwtmMcBj+a2/LDciUFLIHO8tiJNwgZaLvt559N'
                );
                audio.play().catch(() => { });
            });

            await newConnection.start();
            await newConnection.invoke('RegisterUser', userId.toString());

            connectionRef.current = newConnection;
            setIsConnected(true);
            setStatus('🔗 متصل ✅');
            await loadNotifications();
        } catch (err: unknown) {
            const error = err as Error;
            setStatus(`❌ خطا اتصال: ${error.message}`);

        }
    }, [userId, loadNotifications]);


    const disconnect = useCallback(async (): Promise<void> => {
        if (connectionRef.current) {
            try {
                await connectionRef.current.stop();
                connectionRef.current = null;
                setIsConnected(false);
                setStatus('🔌 قطع');
            } catch (err: unknown) {
                console.error('خطا در قطع اتصال:', err);
            }
        }
    }, []);

    // // پاکسازی اتصال هنگام unmount
    // useEffect(() => {
    //     return () => {
    //         if (connectionRef.current) {
    //             connectionRef.current.stop();
    //         }
    //     };
    // }, []);

    // تازه‌سازی خودکار هر 30 ثانیه
    useEffect(() => {
        if (!isConnected) return;

        const interval = setInterval(() => {
            loadNotifications(currentPage);
        }, 30000);

        return () => clearInterval(interval);
    }, [isConnected, loadNotifications]);

    // اتصال اولیه هنگام mount
    useEffect(() => {
        loadNotifications(currentPage); // شروع از صفحه اول
    }, []);

    useEffect(() => {
        console.log('notifications ==>', notifications);
    }, [notifications])

    return (
        <div className="w-96 flex flex-col">
            <div className="flex justify-between px-2">
                <button
                    onClick={connect}
                    disabled={isConnected}
                    className="btn btn-connect"
                >
                    اتصال
                </button>
                <button
                    onClick={disconnect}
                    disabled={!isConnected}
                    className="btn btn-disconnect"
                >
                    قطع
                </button>
                <button
                    onClick={loadNotifications}
                    className="btn btn-refresh"
                    disabled={!isConnected}
                >
                    لود اعلان‌ها
                </button>
            </div>

            <hr className='my-5' />

            {/* Notifications */}
            <div className='max-h-96 overflow-auto'>
                {notifications.length === 0 ? (
                    <div className="empty-state">
                        {isConnected ? 'اعلان جدیدی وجود ندارد' : 'در حال لود اعلان‌ها...'}
                    </div>
                ) : (
                    notifications.map((notif, index) => (
                        <div
                            key={notif.id ?? index}
                            className={` 
                ${!notif.isSeen ? 'unseen' : ''} 
                ${index === 0 ? 'new' : ''}`}
                            role="alert"
                            aria-label={`اعلان: ${notif.title}`}
                        >
                            <div className='p-2'>
                                <div className="flex gap-1 w-full bg-primary p-1.5 rounded-sm border-r-2 border-r-primary-darker cursor-pointer">
                                    <span>{notif.id}-</span>
                                    <span>{notif.title}</span>
                                </div>
                            </div>

                        </div>
                    ))
                )}
            </div>

            {/* Pagination */}
            <div className="flex justify-center gap-2 mt-4">
                <button
                    onClick={() => loadNotifications(currentPage - 1)}
                    disabled={currentPage <= 1 || !isConnected}
                    className="btn btn-pagination"
                >
                    قبل
                </button>
                <span>صفحه {currentPage} از {totalPages}</span>
                <button
                    onClick={() => loadNotifications(currentPage + 1)}
                    disabled={currentPage >= totalPages || !isConnected}
                    className="btn btn-pagination"
                >
                    بعد
                </button>
            </div>
        </div>
    );
};

export default NotificationPanel;