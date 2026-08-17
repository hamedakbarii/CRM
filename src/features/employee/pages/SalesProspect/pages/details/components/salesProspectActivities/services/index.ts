import http from "@/app/config/intereptor";

const getProspectActivity = async (prospectId: number) => {
  try {
    const res = await http.get(`V1/sales-prospect/${prospectId}/activities`);
    return res?.data;
  } catch (err) {
    console.log(err);
  }
};

export { getProspectActivity };
