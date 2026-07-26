import { createContext, useState } from "react";
import moment from "jalali-moment";
import { useAppSelector } from "@/app/store/hooks/useAppSelector";
import { useAbortableCall } from "@/shared/hooks/useAbortableCall";
import { getTicket, getTickets } from "../../services";
import { ICtxValue } from "./interface";
import { IGetTicketsResponse } from "../../services/models/getTickets";
import { IGetTicketResponse } from "../../services/models/getTicket";
import localStorageUtils from "@/shared/lib/utils/localStorage";
import { localStoragesName } from "@/shared/constants/enums";
import { DayRange } from "@hassanmojab/react-modern-calendar-datepicker";
import { IAutoCompleteUIOptions } from "@/shared/ui/autoCompleteUI";

const TicketsContext = createContext<ICtxValue | null>(null);

const TicketsProvider = ({ children }: { children: React.ReactNode }) => {
  const { userInfo } = useAppSelector((s) => s.user);

  const storedParams = localStorageUtils.getItem(
    localStoragesName.ticketParamsKey,
  );

  const [ticketsList, setTicketsList] = useState<IGetTicketsResponse | null>(
    null,
  );
  const [ticket, setTicket] = useState<IGetTicketResponse | null>(null);
  const [selectedTicket, setSelectedTicket] = useState<
    IGetTicketsResponse["list"][number] | null
  >(null);

  const [pageNumber, setPageNumber] = useState(storedParams?.pageNumber ?? 1);
  const [pageSize, setPageSize] = useState(storedParams?.pageSize ?? 25);
  const [name, setName] = useState(storedParams?.name ?? "");
  const [ticketStatus, setTicketStatus] = useState(storedParams?.status ?? "");
  const [customer, setCustomer] = useState<IAutoCompleteUIOptions<
    string,
    number,
    never,
    string | null
  > | null>(storedParams?.customer ?? null);
  const [createDateRange, setCreateDateRange] = useState<DayRange>(
    storedParams?.createDateRange ?? {
      from: null,
      to: null,
    },
  );

  const { isPending: isGetTicketsListLoading, onSubmit: getTicketsList } =
    useAbortableCall(
      async (values: { reset?: boolean }, { signal }) => {
        if (!userInfo) return null;

        const { reset } = values;

        if (reset) {
          setName("");
          setTicketStatus("");
          setCustomer(null);
          setCreateDateRange({
            from: null,
            to: null,
          });
          setPageNumber(1);
          setPageSize(25);
          localStorageUtils.removeItem(localStoragesName.ticketParamsKey);
        }

        setSelectedTicket(null);

        const { from: fromCreateDate, to: upToCreateDate } = createDateRange;
        const FromCreateDate = !reset
          ? fromCreateDate
            ? moment(
                `${fromCreateDate.year}/${fromCreateDate.month}/${fromCreateDate.day}`,
                "jYYYY/jMM/jDD",
              ).format("YYYY-M-D")
            : undefined
          : undefined;
        const UpToCreateDate = !reset
          ? upToCreateDate
            ? moment(
                `${upToCreateDate.year}/${upToCreateDate.month}/${upToCreateDate.day}`,
                "jYYYY/jMM/jDD",
              ).format("YYYY-M-D")
            : undefined
          : undefined;

        const { data } = await getTickets(
          {
            Q: !reset ? (name ? name : undefined) : undefined,
            TicketStatus: !reset
              ? ticketStatus
                ? ticketStatus
                : undefined
              : undefined,
            CustomerId: !reset
              ? customer
                ? customer.value
                : undefined
              : undefined,
            FromCreateDate,
            UpToCreateDate,
            PageNumber: !reset ? pageNumber : 1,
            PageSize: !reset ? pageSize : 25,
          },
          { signal },
        );

        if (!data) return null;
        return data;
      },
      (data) => {
        setTicketsList(data);
      },
      (error) => console.log("ERROR_IN_GETTING_TICKETS_LIST", error),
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
      (error) => console.log("ERROR_IN_GETTING_TICKET", error),
    );

  const handlePersistParams = () => {
    const params = {
      name,
      status,
      customer,
      createDateRange,
      pageNumber,
      pageSize,
    };
    localStorageUtils.setItem(localStoragesName.ticketParamsKey, params);
  };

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
      ticketStatus,
      customer,
      createDateRange,
    },
    actions: {
      setTicket,
      setSelectedTicket,
      setPageNumber,
      setPageSize,
      setName,
      setTicketStatus,
      setCustomer,
      setCreateDateRange,
    },
    handlers: {
      getTicketsList,
      getTicketById,
      handlePersistParams,
    },
  };

  return <TicketsContext value={values}>{children}</TicketsContext>;
};

export { TicketsContext, TicketsProvider };
