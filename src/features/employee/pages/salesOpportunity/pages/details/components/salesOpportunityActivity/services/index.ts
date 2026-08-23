import http from "@/app/config/intereptor";

const getOpportunityActivities = async (opportunityId: number) => {
  try {
    const res = await http.get(
      `V1/crm-activity/gat_all_by_opportunity/${opportunityId}`,
    );
    return res?.data;
  } catch (err) {
    console.log(err);
    throw err;
  }
};

const getOpportunityActivityById = async (activityId: number) => {
  try {
    const res = await http.get(`V1/crm-activity/${activityId}`);
    return res?.data;
  } catch (err) {
    console.log(err);
    throw err;
  }
};

const updateOpportunityActivity = async (activityId: number, params: any) => {
  try {
    const res = await http.put(`V1/crm-activity/${activityId}`, params);
    return res?.data;
  } catch (err) {
    console.log(err);
    throw err;
  }
};

const deleteOpportunityActivity = async (activityId: number) => {
  try {
    const res = await http.delete(`V1/crm-activity/${activityId}`);
    return res?.data;
  } catch (err) {
    console.log(err);
    throw err;
  }
};

const addSalesOpportunityActivity = async (
  opportunityId: number,
  params: any,
) => {
  try {
    const res = await http.post(
      `V1/crm-activity/add_for_opportunity/${opportunityId}`,
      params,
    );
    return res?.data;
  } catch (err) {
    console.log(err);
  }
};

export {
  getOpportunityActivityById,
  updateOpportunityActivity,
  deleteOpportunityActivity,
  addSalesOpportunityActivity,
  getOpportunityActivities,
};
