import http from "@/app/config/intereptor";

const getInventories = async () => {
  const res = await http.get("V1/ware_house/inventories");
  return res?.data;
};

export { getInventories };
