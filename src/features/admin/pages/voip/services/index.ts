import http from "@/app/config/intereptor";

const getAllTenant = async () => {
  const res = await http.get("V1/voip-gateway/get-all-tenant");
  return res?.data;
};

const getTenant = async (tenantId: number) => {
  const res = await http.get("V1/voip-gateway/get-tenant", {
    params: { tenantId },
  });
  return res?.data;
};

const addTenant = async (params: any) => {
  const res = await http.post("V1/voip-gateway/add-tenant", params);
  return res?.data;
};

const updateTenant = async (params: any) => {
  const res = await http.put("V1/voip-gateway/update-tenant", params);
  return res?.data;
};

const setTenantSetting = async (params: any) => {
  const res = await http.post("V1/voip-gateway/set-tenant-setting", params);
  return res?.data;
};

const addTenantEmployee = async (params: any) => {
  const res = await http.post("V1/voip-gateway/add-tenant-employee", params);
  return res?.data;
};

const getTenantEmployee = async (params: any) => {
  const res = await http.post("V1/voip-gateway/get-tenant-employee", params);
  return res?.data;
};

const getAllTenantEmployee = async () => {
  const res = await http.get("V1/voip-gateway/get-all-tenant-employee");
  return res?.data;
};

const updateTenantEmployee = async (params: any) => {
  const res = await http.put("V1/voip-gateway/update-tenant-employee", params);
  return res?.data;
};

const deleteTenantEmployee = async (id: string | number) => {
  const res = await http.delete(`V1/voip-gateway/delete-tenant-employee/${id}`);
  return res?.data;
};

const getCallLogs = async (params?: any) => {
  const res = await http.get("V1/voip-gateway/call-logs", { params });
  return res?.data;
};

export {
  addTenant,
  getTenant,
  getAllTenant,
  updateTenant,
  setTenantSetting,
  addTenantEmployee,
  getTenantEmployee,
  getAllTenantEmployee,
  updateTenantEmployee,
  deleteTenantEmployee,
  getCallLogs,
};
