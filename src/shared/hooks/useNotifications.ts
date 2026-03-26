// hooks/useNotifications.ts
import { useState, useEffect, useCallback } from 'react';
import { notificationService, Notification } from '../../features/employee/layout/NotificationService';

export const useNotifications = (userId?: number) => {
    const [notifications, setNotifications] = useState<Notification[]>([]);
    const [status, setStatus] = useState<string>('🔌 قطع');

    useEffect(() => {
        // Subscribe
        const callbacks = {
            onNotification: (notif: Notification) => {
                setNotifications(prev => [notif, ...prev]);
            },
            onStatusChange: setStatus,
            onConnect: () => console.log('متصل شد'),
            onDisconnect: () => console.log('قطع شد')
        };

        const unsubscribe = notificationService.subscribe(callbacks);

        // Connect
        notificationService.connect(userId);

        return unsubscribe;
    }, [userId]);

    const disconnect = useCallback(() => {
        notificationService.disconnect();
    }, []);

    return {
        notifications,
        status,
        unseenCount: notifications.filter(n => !n.isSeen).length,
        totalCount: notifications.length,
        connect: () => notificationService.connect(userId),
        disconnect
    };
};