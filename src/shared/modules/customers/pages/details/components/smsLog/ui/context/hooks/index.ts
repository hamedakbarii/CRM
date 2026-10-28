import { useContext } from "react";
import { SmsLogContext } from "..";

const useSmsLogCtx = () => {
  const ctx = useContext(SmsLogContext);
  if (!ctx) throw new Error("useSmsLogCtx must be used within SmsLogProvider");

  return ctx;
};

export { useSmsLogCtx };
