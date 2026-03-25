import { Stack } from "@mui/material";
import { useEffect, useRef, useState } from "react";

import { useGetDateTimeQuery } from "@/app/store/api/staticData";
import {
  toPersianDigits,
  ToShamsiDate,
} from "@/shared/lib/helper/dateTimeHelper";

import { ICONS } from "@/shared/constants/icons";

const DateTimeFooter = () => {
  const { data, isSuccess } = useGetDateTimeQuery();

  const [nowTime, setNowTime] = useState<string>("");
  const timeRef = useRef<Date | null>(null);

  function updateTime() {
    if (!timeRef.current) return;
    const h = ("0" + timeRef.current.getHours()).slice(-2);
    const m = ("0" + timeRef.current.getMinutes()).slice(-2);
    const s = ("0" + timeRef.current.getSeconds()).slice(-2);
    setNowTime(`${h}:${m}:${s}`);
  }

  useEffect(() => {
    if (!data || !isSuccess) return;

    timeRef.current = new Date(data);

    updateTime();

    const interval = setInterval(() => {
      if (timeRef.current) {
        timeRef.current.setSeconds(timeRef.current.getSeconds() + 1);
        updateTime();
      }
    }, 1000);

    return () => clearInterval(interval);
  }, [data, isSuccess]);

  return (
    <Stack
      spacing={2}
      direction={"row"}
      className="w-full justify-between !mt-auto"
    >
      <Stack spacing={2} direction={"row"}>
        {isSuccess && (
          <div className="font-bold flex text-sm items-center gap-6 text-slate-800">
            
            
            <div className="flex gap-1 items-center"><ICONS.CalendarClock className="size-5 -translate-y-0.5" />{` ${ToShamsiDate(data)}`}</div>
            <div className="flex gap-1 items-center"><ICONS.Clock className="size-5 -translate-y-0.5" />{`${toPersianDigits(nowTime)}`}</div>
          </div>
        )}
      </Stack>
    </Stack>
  );
};

export default DateTimeFooter;
