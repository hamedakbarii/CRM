import http from "@/app/config/intereptor";
import { AxiosRequestConfig } from "axios";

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

const getOpportunityById = async (
  salesOpportunityId: number,
  noteId: number,
) => {
  try {
    const res = await http.get(
      `V1/sales-opportunities/${salesOpportunityId}/notes/${noteId}`,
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

const deleteOpportunityNote = async (
  salesOpportunityId: number,
  noteId: number,
) => {
  try {
    const res = await http.delete(
      `V1/sales-opportunities/${salesOpportunityId}/notes/${noteId}`,
    );
    return res?.data;
  } catch (err) {
    console.log(err);
    throw err;
  }
};

const updateOpportunityNote = async (
  salesOpportunityId: number,
  noteId: number,
  params: any,
  config?: AxiosRequestConfig,
) => {
  try {
    const res = await http.put(
      `V1/sales-opportunities/${salesOpportunityId}/notes/${noteId}`,
      params,
      config,
    );
    return res?.data;
  } catch (err) {
    console.log(err);
    throw err;
  }
};

export {
  getOpportunityNotes,
  createOpportunityNote,
  deleteOpportunityNote,
  getOpportunityById,
  updateOpportunityNote,
};
