import { AxiosRequestConfig } from "axios";

import http from "@/app/config/intereptor";
import { IResBase } from "@/app/config/intereptor/base";

import {
  IListParams,
  INote,
  INoteContent,
  INoteContentListItem,
  INotePage,
  INoteSection,
  IPagedList,
} from "./models";

const listParams = (params?: IListParams) => ({
  title: params?.title ?? "",
  pageNumber: params?.pageNumber ?? 1,
  pageSize: params?.pageSize ?? 100,
});

// ─── Notes ──────────────────────────────────────────────────
const getNotes = async (params?: IListParams, config?: AxiosRequestConfig) => {
  const res = await http.get<IResBase<IPagedList<INote>>>("V1/notes", {
    ...config,
    params: listParams(params),
  });
  return res.data;
};

const getNote = async (id: number, config?: AxiosRequestConfig) => {
  const res = await http.get<IResBase<INote>>(`V1/notes/${id}`, config);
  return res.data;
};

const createNote = async (title: string, config?: AxiosRequestConfig) => {
  const res = await http.post<IResBase<string[] | null>>(
    `V1/notes/${encodeURIComponent(title)}`,
    undefined,
    config,
  );
  return res.data;
};

const updateNote = async (
  id: number,
  title: string,
  config?: AxiosRequestConfig,
) => {
  const res = await http.put<IResBase<string[] | null>>(
    `V1/notes/${id}`,
    undefined,
    { ...config, params: { title } },
  );
  return res.data;
};

const deleteNote = async (id: number, config?: AxiosRequestConfig) => {
  const res = await http.delete<IResBase<null>>(`V1/notes/${id}`, config);
  return res.data;
};

// ─── Sections ───────────────────────────────────────────────
const getSections = async (
  noteId: number,
  params?: IListParams,
  config?: AxiosRequestConfig,
) => {
  const res = await http.get<IResBase<IPagedList<INoteSection>>>(
    `V1/notes/${noteId}/section`,
    { ...config, params: listParams(params) },
  );
  return res.data;
};

const createSection = async (
  body: { noteId: number; title: string },
  config?: AxiosRequestConfig,
) => {
  const res = await http.post<IResBase<string[] | null>>(
    "V1/notes/section",
    body,
    config,
  );
  return res.data;
};

const updateSection = async (
  body: { noteId: number; sectionId: number; title: string },
  config?: AxiosRequestConfig,
) => {
  const res = await http.put<IResBase<string[] | null>>(
    "V1/notes/section",
    body,
    config,
  );
  return res.data;
};

const deleteSection = async (
  noteId: number,
  sectionId: number,
  config?: AxiosRequestConfig,
) => {
  const res = await http.delete<IResBase<null>>(
    `V1/notes/${noteId}/section/${sectionId}`,
    config,
  );
  return res.data;
};

// ─── Pages ──────────────────────────────────────────────────
const getPages = async (
  noteId: number,
  sectionId: number,
  params?: IListParams,
  config?: AxiosRequestConfig,
) => {
  const res = await http.get<IResBase<IPagedList<INotePage>>>(
    `V1/notes/${noteId}/section/${sectionId}/page`,
    { ...config, params: listParams(params) },
  );
  return res.data;
};

const createPage = async (
  body: { noteId: number; sectionId: number; title: string },
  config?: AxiosRequestConfig,
) => {
  const res = await http.post<IResBase<string[] | null>>(
    "V1/notes/section/page",
    body,
    config,
  );
  return res.data;
};

const updatePage = async (
  body: {
    noteId: number;
    sectionId: number;
    pageId: number;
    title: string;
  },
  config?: AxiosRequestConfig,
) => {
  const res = await http.put<IResBase<string[] | null>>(
    "V1/notes/section/page",
    body,
    config,
  );
  return res.data;
};

const deletePage = async (
  noteId: number,
  sectionId: number,
  pageId: number,
  config?: AxiosRequestConfig,
) => {
  const res = await http.delete<IResBase<null>>(
    `V1/notes/${noteId}/section/${sectionId}/page/${pageId}`,
    config,
  );
  return res.data;
};

// ─── Page contents ──────────────────────────────────────────
const getPageContents = async (
  noteId: number,
  sectionId: number,
  pageId: number,
  params?: IListParams,
  config?: AxiosRequestConfig,
) => {
  const res = await http.get<IResBase<IPagedList<INoteContentListItem>>>(
    `V1/notes/${noteId}/section/${sectionId}/page/${pageId}/content`,
    { ...config, params: listParams(params) },
  );
  return res.data;
};

const getPageContent = async (
  noteId: number,
  sectionId: number,
  pageId: number,
  contentId: number,
  config?: AxiosRequestConfig,
) => {
  const res = await http.get<IResBase<INoteContent>>(
    `V1/notes/${noteId}/section/${sectionId}/page/${pageId}/content/${contentId}`,
    config,
  );
  return res.data;
};

const createPageContent = async (
  body: {
    noteId: number;
    sectionId: number;
    pageId: number;
    title: string;
    content: string;
  },
  config?: AxiosRequestConfig,
) => {
  const res = await http.post<IResBase<string[] | null>>(
    "V1/notes/section/page/content",
    { ...body, files: [] },
    config,
  );
  return res.data;
};

const updatePageContent = async (
  body: {
    noteId: number;
    sectionId: number;
    pageId: number;
    contentId: number;
    title: string;
    content: string;
  },
  config?: AxiosRequestConfig,
) => {
  const res = await http.put<IResBase<string[] | null>>(
    "V1/notes/section/page/content",
    { ...body, files: [] },
    config,
  );
  return res.data;
};

export {
  getNotes,
  getNote,
  createNote,
  updateNote,
  deleteNote,
  getSections,
  createSection,
  updateSection,
  deleteSection,
  getPages,
  createPage,
  updatePage,
  deletePage,
  getPageContents,
  getPageContent,
  createPageContent,
  updatePageContent,
};
