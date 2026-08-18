import http from "@/app/config/intereptor";

const createOpportunityContact = async (
  salesOpportunityId: number,
  params: any,
) => {
  try {
    const res = await http.post(
      `V1/sales-opportunities/${salesOpportunityId}/contacts`,
      params,
    );
    return res?.data;
  } catch (err) {
    console.log(err);
  }
};

export { createOpportunityContact };
