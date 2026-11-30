import http from "@/app/config/intereptor";
import { IRoleBuilderSettings } from "./models";

const getFilterSettingType = async () => {
  const res = await http.get("V1/parsiz-patient/get-filter-setting-type");
  return res?.data;
};

const getRoleBuilderSetting = async (parsizProductId: string | number) => {
  const res = await http.get(
    `V1/parsiz-patient/get-patient-filter/${parsizProductId}`,
  );
  return res?.data;
};

const setRoleBuilderSetting = async (
  parsizProductId: string | number,
  body: IRoleBuilderSettings,
) => {
  const res = await http.post(
    `V1/parsiz-patient/set-filter-setting/${parsizProductId}`,
    body,
  );
  return res?.data;
};

const updateRoleBuilderSetting = async (
  parsizProductId: string | number,
  body: IRoleBuilderSettings,
) => {
  const res = await http.put(
    `V1/parsiz-patient/update-filter-setting/${parsizProductId}`,
    body,
  );
  return res?.data;
};

export {
  getFilterSettingType,
  getRoleBuilderSetting,
  setRoleBuilderSetting,
  updateRoleBuilderSetting,
};
