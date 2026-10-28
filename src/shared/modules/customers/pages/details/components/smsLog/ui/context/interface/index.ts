import { Dispatch, SetStateAction } from "react";

export interface ISmsLog {
  customerName: string;
  productName: string;
  phoneNumber: string;
  message: string;
  description: string;
  createdOn: string;
}

export interface ICtxValue {
  states: {
    smsLogList: ISmsLog[];
  };
  actions: {
    setSmsLogList: Dispatch<SetStateAction<ISmsLog[]>>;
  };
  handlers: {
    getSmsLogList: (customerId: string | number) => Promise<void>;
  };
}
