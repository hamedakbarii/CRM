import http from "@/app/config/intereptor";

const getProspectActivities = async (prospectId: number) => {
  try {
    const res = await http.get(`V1/sales-prospect/${prospectId}/activities`);
    return res?.data;
  } catch (err) {
    console.log(err);
  }
};

export { getProspectActivities };
