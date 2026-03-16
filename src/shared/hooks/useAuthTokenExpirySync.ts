import { useEffect, useRef } from "react";

import { useAppDispatch } from "@/app/store/hooks/useAppDispatch";
import { logout } from "@/app/store/user";

import localStorageUtils from "../lib/utils/localStorage";
import { localStoragesName } from "../constants/enums";
import { ILoginResponse } from "@/features/auth/services/models/login";

function parseExpireDate(expire: string | undefined | null): number | null {
  if (!expire) return null;
  const normalized = expire.replace(/(\.\d{3})\d+(Z|[+-]\d{2}:\d{2})$/, "$1$2");
  const t = Date.parse(normalized);
  return Number.isNaN(t) ? null : t;
}

export function useAuthTokenExpirySync({
  skewMs = 5000,
  clearIfTokenIsMissing = true,
}: {
  skewMs?: number;
  clearIfTokenIsMissing?: boolean;
}) {
  const dispatch = useAppDispatch();
  const timerRef = useRef<number | null>(null);

  const clearUserInfo = () => {
    try {
      dispatch(logout());
    } catch (err) {
      console.warn("Failed to clear userInfo", err);
    }
  };

  useEffect(() => {
    if (typeof window === "undefined") return;

    const schedule = () => {
      if (timerRef.current) {
        clearTimeout(timerRef.current);
        timerRef.current = null;
      }

      const rawToken = localStorageUtils.getItem(localStoragesName.token) as
        | ILoginResponse["jwtToken"]
        | undefined;
      if (rawToken === undefined || rawToken === null) {
        setTimeout(schedule, 2000);
        return;
      }

      try {
        const expireAt = parseExpireDate(rawToken.expireDate);
        if (!expireAt) return; // no valid expiry → nothing to schedule

        const delay = Math.max(0, expireAt - skewMs - Date.now());
        if (delay === 0) {
          clearUserInfo();
          return;
        }

        timerRef.current = window.setTimeout(clearUserInfo, delay);
      } catch {
        clearUserInfo();
      }
    };

    schedule();

    const onFocus = () => schedule();
    const onVis = () => {
      if (document.visibilityState === "visible") schedule();
    };
    window.addEventListener("focus", onFocus);
    document.addEventListener("visibilitychange", onVis);

    return () => {
      if (timerRef.current) clearTimeout(timerRef.current);
      window.removeEventListener("focus", onFocus);
      document.removeEventListener("visibilitychange", onVis);
    };
  }, [skewMs, clearIfTokenIsMissing]);
}
