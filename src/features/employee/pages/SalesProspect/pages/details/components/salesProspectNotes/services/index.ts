import http from "@/app/config/intereptor";
import { AxiosRequestConfig } from "axios";

const createProspectNote = async (
  prospectId: number,
  params: any,
  config?: AxiosRequestConfig,
) => {
  try {
    const res = await http.post(
      `V1/crm_note/add_for_prospect/${prospectId}`,
      params,
      config,
    );
    return res?.data;
  } catch (err) {
    console.log(err);
    throw err;
  }
};

const getAllProspectNote = async (
  prospectId: number,
  config?: AxiosRequestConfig,
) => {
  try {
    const res = await http.get(
      `V1/crm_note/get_all_by_prospect/${prospectId}`,
      config,
    );
    return res?.data;
  } catch (err) {
    console.log(err);
    throw err;
  }
};

const getProspectNoteById = async (
  noteId: number,
  config?: AxiosRequestConfig,
) => {
  try {
    const res = await http.get(`V1/crm_note/${noteId}`, config);
    return res?.data;
  } catch (err) {
    console.log(err);
    throw err;
  }
};

const updateProspectNote = async (
  noteId: number,
  params: any,
  config?: AxiosRequestConfig,
) => {
  try {
    const res = await http.put(`V1/crm_note/${noteId}`, params, config);
    return res?.data;
  } catch (err) {
    console.log(err);
    throw err;
  }
};

const deleteProspectNote = async (noteId: number) => {
  try {
    const res = await http.delete(`V1/crm_note/${noteId}`);
    return res?.data;
  } catch (err) {
    console.log(err);
    throw err;
  }
};

export {
  createProspectNote,
  getAllProspectNote,
  getProspectNoteById,
  updateProspectNote,
  deleteProspectNote,
};
