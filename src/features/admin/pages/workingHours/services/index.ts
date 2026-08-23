// services.ts
import http from "@/app/config/intereptor";
import { IAddSetting } from "./models";

const addSetting = async (params: IAddSetting) => {
  try {
    const res = await http.post(`V1/AppSetting`, params);
    return res?.data;
  } catch (err) {
    console.log(err);
    throw err;
  }
};

const getSettings = async () => {
  try {
    const res = await http.get(`V1/AppSetting`);
    return res?.data;
  } catch (err) {
    console.log(err);
    throw err;
  }
};

const updateSetting = async (id: number, params: IAddSetting) => {
  try {
    const res = await http.put(`V1/AppSetting/${id}`, params);
    return res?.data;
  } catch (err) {
    console.log(err);
    throw err;
  }
};

const deleteSetting = async (id: number) => {
  try {
    const res = await http.delete(`V1/AppSetting/${id}`);
    return res?.data;
  } catch (err) {
    console.log(err);
    throw err;
  }
};

export { addSetting, getSettings, updateSetting, deleteSetting };
