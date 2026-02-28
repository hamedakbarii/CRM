import { createContext, useState } from "react";

import { useAppSelector } from "@/app/store/hooks/useAppSelector";
import { useAbortableCall } from "@/shared/hooks/useAbortableCall";
import { getTickets } from "../../services";

import { ICtxValue } from "./interface";
import { IGetTicketsResponse } from "../../services/models/getTickets";

const TicketsContext = createContext<ICtxValue | null>(null);

const TicketsProvider = ({ children }: { children: React.ReactNode }) => {
  const { userInfo } = useAppSelector((s) => s.user);

  const [ticketsList, setTicketsList] = useState<IGetTicketsResponse | null>(
    null
  );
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
      (error) => console.log("ERROR_IN_GETTING_CUSTOMER_NOTES_LIST", error)
    );

  const isLoading = isGetTicketsListLoading;

  const values: ICtxValue = {
    states: {
      isLoading,
      ticketsList,
      selectedTicket,
      pageNumber,
      pageSize,
      name,
    },
    actions: {
      setSelectedTicket,
      setPageNumber,
      setPageSize,
      setName,
    },
    handlers: {
      getTicketsList,
    },
  };

  return <TicketsContext value={values}>{children}</TicketsContext>;
};

export { TicketsContext, TicketsProvider };
