import http from "@/app/config/intereptor";

const getCategoriesList = async () => {
  const res = await http.get(`V1/ware_house/material_group`);
  return res?.data;
};

const getMaterialsList = async () => {
  const res = await http.get(`V1/ware_house/materials`);
  return res?.data;
};

export { getCategoriesList, getMaterialsList };
