import http from "@/app/config/intereptor";

const getInventories = async (params?: {
  PageNumber?: number;
  PageSize?: number;
}) => {
  const res = await http.get("V1/ware_house/inventories", { params });
  return res?.data;
};

export { getInventories };
