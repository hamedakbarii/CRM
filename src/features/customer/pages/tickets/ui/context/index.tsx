import { createContext, useState } from "react";

import { useAppSelector } from "@/app/store/hooks/useAppSelector";
import { useAbortableCall } from "@/shared/hooks/useAbortableCall";
import { getTicket, getTickets } from "../../services";

import { ICtxValue } from "./interface";
import { IGetTicketsResponse } from "../../services/models/getTickets";
import { IGetTicketResponse } from "../../services/models/getTicket";

const TicketsContext = createContext<ICtxValue | null>(null);

const TicketsProvider = ({ children }: { children: React.ReactNode }) => {
  const { userInfo } = useAppSelector((s) => s.user);

  const [ticketsList, setTicketsList] = useState<IGetTicketsResponse | null>(
    null
  );
  const [ticket, setTicket] = useState<IGetTicketResponse | null>(null);
  const [selectedTicket, setSelectedTicket] = useState<
    IGetTicketsResponse["list"][number] | null
  >(null);
  const [pageNumber, setPageNumber] = useState(1);
  const [pageSize, setPageSize] = useState(25);
  const [name, setName] = useState("");

  const { isPending: isGetTicketsListLoading, onSubmit: getTicketsList } =
    useAbortableCall(
      async (values: { reset?: boolean }, { signal }) => {
        if (!userInfo) return null;

        const { reset } = values;

        if (reset) {
          setName("");
          setPageNumber(1);
          setPageSize(25);
        }

        setSelectedTicket(null);

        const { data } = await getTickets(
          {
            Q: !reset ? (name ? name : undefined) : undefined,
            PageNumber: !reset ? pageNumber : 1,
            PageSize: !reset ? pageSize : 25,
          },
          { signal }
        );
        if (!data) return null;

        return data;
      },
      (data) => {
        setTicketsList(data);
      },
      (error) => console.log("ERROR_IN_GETTING_TICKETS_LIST", error)
    );

  const { isPending: isGetTicketByIdLoading, onSubmit: getTicketById } =
    useAbortableCall(
      async (id: number, { signal }) => {
        const { data } = await getTicket(id, { signal });
        if (!data) return null;

        return data;
      },
      (data) => {
        setTicket(data);
      },
      (error) => console.log("ERROR_IN_GETTING_TICKET", error)
    );

  const isLoading = isGetTicketsListLoading || isGetTicketByIdLoading;

  const values: ICtxValue = {
    states: {
      isLoading,
      ticketsList,
      selectedTicket,
      pageNumber,
      pageSize,
      name,
      ticket,
    },
    actions: {
      setTicket,
      setSelectedTicket,
      setPageNumber,
      setPageSize,
      setName,
    },
    handlers: {
      getTicketsList,
      getTicketById,
    },
  };

  return <TicketsContext value={values}>{children}</TicketsContext>;
};

export { TicketsContext, TicketsProvider };
