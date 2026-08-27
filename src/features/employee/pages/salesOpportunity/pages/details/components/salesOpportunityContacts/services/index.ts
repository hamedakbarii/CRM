import http from "@/app/config/intereptor";

const createOpportunityContact = async (opportunityId: number, params: any) => {
  try {
    const res = await http.post(
      `V1/crm_contact/for_opportunity/${opportunityId}`,
      params,
    );
    return res?.data;
  } catch (err) {
    console.log(err);
  }
};

const getOpportunityContactsById = async (contactId: number) => {
  try {
    const res = await http.get(`V1/crm_contact/${contactId}`);

    return res?.data;
  } catch (err) {
    console.log(err);
  }
};

export { createOpportunityContact, getOpportunityContactsById };
