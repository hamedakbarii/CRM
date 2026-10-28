import http from "@/app/config/intereptor";

const getSmsLog = async (customerId: string | number) => {
  const res = await http.get("V1/sms/get-logs", {
    params: { customerId },
  });
  return res?.data;
};

export { getSmsLog };
