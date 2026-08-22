import http from "@/app/config/intereptor";

const getOpportunityActivityById = async (
  salesOpportunityId: number,
  activityId: number,
) => {
  try {
    const res = await http.get(
      `V1/sales-opportunities/${salesOpportunityId}/activities/${activityId}`,
    );
    return res?.data;
  } catch (err) {
    console.log(err);
    throw err;
  }
};

const updateOpportunityActivity = async (
  salesOpportunityId: number,
  activityId: number,
  params: any,
) => {
  try {
    const res = await http.put(
      `V1/sales-opportunities/${salesOpportunityId}/activities/${activityId}`,
      params,
    );
    return res?.data;
  } catch (err) {
    console.log(err);
    throw err;
  }
};

const deleteOpportunityActivity = async (
  salesOpportunityId: number,
  activityId: number,
) => {
  try {
    const res = await http.delete(
      `V1/sales-opportunities/${salesOpportunityId}/activities/${activityId}`,
    );
    return res?.data;
  } catch (err) {
    console.log(err);
    throw err;
  }
};

export {
  getOpportunityActivityById,
  updateOpportunityActivity,
  deleteOpportunityActivity,
};
