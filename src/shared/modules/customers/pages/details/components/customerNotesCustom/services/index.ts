import http from "@/app/config/intereptor";

const getCustomerNoteById = async (noteId: number) => {
  const res = await http.get(`V1/crm_note/${noteId}`);
  return res?.data;
};

const updateNote = async (noteId: number, data: any) => {
  const res = await http.put(`V1/crm_note/${noteId}`, data);
  return res?.data;
};

export { getCustomerNoteById, updateNote };
