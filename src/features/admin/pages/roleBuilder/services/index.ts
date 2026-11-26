import http from "@/app/config/intereptor";
import { IRoleBuilderSettings } from "./models";

// TODO: parsizProductUniqueId source is not finalized. Wire this to the real source
// (userInfo/tenant/product setting) once backend contract is confirmed.
const getFilterSettingType = async () => {
  const res = await http.get("V1/parsiz-patient/get-filter-setting-type");
  return res?.data;
};

const getRoleBuilderSetting = async (parsizProductUniqueId: string | number) => {
  const res = await http.get(
    `V1/parsiz-patient/get-patient-filter/${parsizProductUniqueId}`,
  );
  return res?.data;
};

const setRoleBuilderSetting = async (
  parsizProductUniqueId: string | number,
  body: IRoleBuilderSettings,
) => {
  const res = await http.post(
    `V1/parsiz-patient/set-filter-setting/${parsizProductUniqueId}`,
    body,
  );
  return res?.data;
};

const updateRoleBuilderSetting = async (
  parsizProductUniqueId: string | number,
  body: IRoleBuilderSettings,
) => {
  const res = await http.put(
    `V1/parsiz-patient/update-filter-setting/${parsizProductUniqueId}`,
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
