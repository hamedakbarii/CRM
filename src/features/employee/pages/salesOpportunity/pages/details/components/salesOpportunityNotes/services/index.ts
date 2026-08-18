import http from "@/app/config/intereptor";

const getOpportunityNotes = async (salesOpportunityId: number) => {
  try {
    const res = await http.get(
      `V1/sales-opportunities/${salesOpportunityId}/notes`,
    );
    return res?.data;
  } catch (err) {
    console.log(err);
    throw err;
  }
};

const createOpportunityNote = async (
  salesOpportunityId: number,
  params: any,
) => {
  try {
    const res = await http.post(
      `V1/sales-opportunities/${salesOpportunityId}/notes`,
      params,
    );
    return res?.data;
  } catch (err) {
    console.log(err);
    throw err;
  }
};

export { getOpportunityNotes, createOpportunityNote };
