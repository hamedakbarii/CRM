import http from "@/app/config/intereptor";

const getCustomerActivityById = async (activityId: number) => {
  const res = await http.get(`V1/crm-activity/${activityId}`);
  return res?.data;
};

export { getCustomerActivityById };
