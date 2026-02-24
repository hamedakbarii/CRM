import axios, { AxiosInstance } from "axios";
import { defaultHeaders } from "./authHeader";

export const downloadFileAsync = async (
  url: string,
  params: any,
  fileName?: string,
  axiosInstance?: AxiosInstance,
  baseURL?: string
) => {
  try {
    const authHeader = defaultHeaders();
    const customAxios =
      axiosInstance ||
      axios.create({
        baseURL: baseURL || import.meta.env.VITE_REACT_APP_API_BASE_URL,
        headers: {
          ...authHeader,
        },
      });

    const res = await customAxios.request({
      url,
      method: "GET",
      responseType: "blob",
      params: { ...params },
      paramsSerializer: {
        indexes: null,
      },
    });

    const href = URL.createObjectURL(res.data);

    // create "a" HTML element with href to file & click
    const link = document.createElement("a");
    link.href = href;
    link.setAttribute("download", `${fileName ? fileName : "report"}`); //or any other extension
    document.body.appendChild(link);
    link.click();

    // clean up "a" element & remove ObjectURL
    document.body.removeChild(link);
    URL.revokeObjectURL(href);
  } catch (err: unknown) {
    axios.get(url, {
      params,
      paramsSerializer: {
        indexes: null,
      },
    });

    console.error(err);
  }
};
