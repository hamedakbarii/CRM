import http from "@/app/config/intereptor";
import { IResBase } from "@/app/config/intereptor/base";
import { AxiosRequestConfig } from "axios";
import { IGetTicketsParams, IGetTicketsResponse } from "./models/getTickets";
import { IGetTicketResponse } from "./models/getTicket";
import { ICreateTicketBody } from "./models/createTicket";
import { IEditTicketBody } from "./models/editTicket";
import { ISendTicketMessageBody } from "./models/ISendTicketMessageBody";
import { ITicketMessage } from "./models/getTicketMessage";

const getTickets = async (
  params: IGetTicketsParams,
  config?: AxiosRequestConfig<any>,
) => {
  const res = await http.get<IResBase<IGetTicketsResponse>>("V1/Ticket", {
    ...config,
    params,
  });

  return res.data;
};

const getTicket = async (id: number, config?: AxiosRequestConfig<any>) => {
  const res = await http.get<IResBase<IGetTicketResponse>>(
    `V1/Ticket/${id}`,
    config,
  );

  return res.data;
};

const createTicket = async (
  body: ICreateTicketBody,
  config?: AxiosRequestConfig<any>,
) => {
  const res = await http.post<IResBase<null>>("V1/Ticket", body, config);
  return res.data;
};

const editTicket = async (
  body: IEditTicketBody,
  config?: AxiosRequestConfig<any>,
) => {
  const res = await http.put<IResBase<null>>(
    `V1/Ticket/${body.id}`,
    body,
    config,
  );
  return res.data;
};

const deleteTicket = async (id: number, config?: AxiosRequestConfig<any>) => {
  const res = await http.delete<IResBase<null>>(`V1/Ticket/${id}`, config);
  return res.data;
};

const sendTicketMessage = async (
  body: ISendTicketMessageBody,
  config?: AxiosRequestConfig<any>,
) => {
  const res = await http.post<IResBase<null>>(
    "/V1/TicketMessage",
    body,
    config,
  );
  return res.data;
};

const getTicketMessage = async (
  params: { ticketId: number },
  config?: AxiosRequestConfig<any>,
) => {
  const res = await http.get<IResBase<ITicketMessage[]>>("/V1/TicketMessage", {
    ...config,
    params,
  });
  return res.data;
};

const convertTicketToTask = async (params: any) => {
  const res = await http.post<IResBase<null>>(
    "V1/Ticket/convert_to_task",
    params,
  );
  return res.data;
};

export {
  getTickets,
  getTicket,
  createTicket,
  editTicket,
  deleteTicket,
  getTicketMessage,
  sendTicketMessage,
  convertTicketToTask,
};
