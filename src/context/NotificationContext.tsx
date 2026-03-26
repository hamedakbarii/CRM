// contexts/NotificationContext.tsx
import React, { createContext, ReactNode, useContext, useMemo } from 'react';

export interface Notification {
    id?: number;
    title: string;
    description?: string;
    createDate: string;
    isSeen: boolean;
}

export interface NotificationContextType {
    notifications: Notification[];
    unseenCount: number;
    totalCount: number;
    isConnected: boolean;
    userId: number;
    setUserId: React.Dispatch<React.SetStateAction<number>>;
}

export const NotificationContext = createContext<NotificationContextType | null>(null);

export const NotificationProvider: React.FC<{ children: ReactNode }> = ({ children }) => {

    const value = useMemo<NotificationContextType>(() => ({
        notifications: [],
        unseenCount: 0,
        totalCount: 0,
        isConnected: false,
        userId: 1073,
        setUserId: () => { }
    }), []);

    return (
        <NotificationContext.Provider value={value}>
            {children}
        </NotificationContext.Provider>
    );
};

export const useNotifications = (): NotificationContextType => {
    const context = useContext(NotificationContext);
    if (!context) {
        throw new Error('useNotifications باید داخل NotificationProvider باشه');
    }
    return context;
};