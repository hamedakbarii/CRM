// hooks/useIdleSession.ts
import { useEffect, useRef } from "react";
// import { useNavigate } from "react-router-dom";
import { useAppDispatch } from "@/app/store/hooks/useAppDispatch";
import { logout } from "@/app/store/user";

interface UseIdleSessionProps {
    timeoutMinutes?: number; // 60 دقیقه پیش‌فرض
    events?: string[]; // رویدادهایی که فعالیت محسوب می‌شوند
    enabled?: boolean; // فقط برای کاربران لاگین شده
}

export function useIdleSession({
    timeoutMinutes = 60,
    events = ["mousemove", "mousedown", "keydown", "scroll", "touchstart", "click"],
    enabled = true,
}: UseIdleSessionProps = {}) {
    const dispatch = useAppDispatch();
    // const navigate = useNavigate();
    const timerRef = useRef<number | null>(null);
    const timeoutMs = timeoutMinutes * 60 * 1000;

    const resetTimer = () => {
        if (timerRef.current) {
            clearTimeout(timerRef.current);
        }

        timerRef.current = window.setTimeout(() => {
            // Session منقضی شد
            console.log(`Session idle for ${timeoutMinutes} minutes, logging out...`);
            dispatch(logout());
            // navigate("/login", { replace: true });
        }, timeoutMs);
    };

    const clearTimer = () => {
        if (timerRef.current) {
            clearTimeout(timerRef.current);
            timerRef.current = null;
        }
    };

    useEffect(() => {
        if (!enabled) return;

        resetTimer();

        // ثبت رویدادهای فعالیت کاربر
        events.forEach(event => {
            window.addEventListener(event, resetTimer);
        });

        // پاک کردن هنگام unmount
        return () => {
            clearTimer();
            events.forEach(event => {
                window.removeEventListener(event, resetTimer);
            });
        };
    }, [enabled, timeoutMinutes, ...events]);
}