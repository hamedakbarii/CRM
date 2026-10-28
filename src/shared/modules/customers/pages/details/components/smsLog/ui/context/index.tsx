import { createContext, ReactNode, useState } from "react";
import { getSmsLog } from "../../services";
import { ICtxValue, ISmsLog } from "./interface";

const SmsLogContext = createContext<ICtxValue | null>(null);

const SmsLogProvider = ({ children }: { children: ReactNode }) => {
  const [smsLogList, setSmsLogList] = useState<ISmsLog[]>([]);

  const getSmsLogList = async (customerId: string | number) => {
    const res = await getSmsLog(customerId);
    setSmsLogList(res?.data?.list);
  };

  const value: ICtxValue = {
    states: {
      smsLogList,
    },
    actions: {
      setSmsLogList,
    },
    handlers: {
      getSmsLogList,
    },
  };

  return <SmsLogContext value={value}>{children}</SmsLogContext>;
};

export { SmsLogProvider, SmsLogContext };
