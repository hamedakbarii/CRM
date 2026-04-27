import { useState, useRef, useEffect } from "react";

import { useAbortableCall } from "@/shared/hooks/useAbortableCall";
import { getCustomersSelectList } from "@/shared/services";
import { getTasksSelectList } from "@/shared/services";
import { cn } from "@/shared/lib";

import { useTabCtx } from "@/app/providers/tabProvider/hooks";
import { TextFieldUI } from "@/shared/ui/textFieldUI";
import { PopoverCol } from "@/shared/ui/popoverCol";

import { ICONS } from "@/shared/constants/icons";
import {
  EmployeeRoutes,
  EmployeeRoutesLabel,
} from "@/app/routes/privateRoutes/employee/types";
import { IGetCustomersSelectListResponse } from "@/shared/services/models/customersSelectList";
import { IGetTasksSelectListResponse } from "@/shared/services/models/tasksSelectList";
import { getImageSrc } from "@/shared/lib/helper/getImageSrc";
import { Pagination } from "@mui/material";

type SearchType = "customer" | "task";

type CustomerListType = IGetCustomersSelectListResponse["list"][number];
type TaskListType = IGetTasksSelectListResponse["list"][number];

type SearchResultType =
  | { type: "customer"; data: IGetCustomersSelectListResponse | null }
  | { type: "task"; data: IGetTasksSelectListResponse | null };

export const Searchbar = () => {
  const {
    handlers: { onNavigate },
  } = useTabCtx();

  const [searchType, setSearchType] = useState<SearchType>("customer");
  const [query, setQuery] = useState("");
  const [customers, setCustomers] =
    useState<IGetCustomersSelectListResponse | null>(null);
  const [tasks, setTasks] = useState<IGetTasksSelectListResponse | null>(null);
  const [showList, setShowList] = useState(false);
  const [currentPage, setCurrentPage] = useState(1);

  const searchRef = useRef<HTMLFormElement>(null);

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (
        searchRef.current &&
        !searchRef.current.contains(event.target as Node)
      ) {
        setShowList(false);
      }
    };

    document.addEventListener("mousedown", handleClickOutside);
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
    };
  }, []);

  const handleNavigateToCustomer = (customer: CustomerListType) => {
    onNavigate({
      title: `${EmployeeRoutesLabel[EmployeeRoutes.CustomerDetails]} ${
        customer.name
      }`,
      path: `${EmployeeRoutes.Customers}/details/${customer.id}`,
    });
    setShowList(false);
  };

  const handleNavigateToTask = (task: TaskListType) => {
    onNavigate({
      title: `${EmployeeRoutesLabel[EmployeeRoutes.EditTask]} ${task.title}`,
      path: `${EmployeeRoutes.Tasks}/${task.id}`,
    });
    setShowList(false);
  };

  const handlePageChange = async (page: number) => {
    if (!query) return;

    setCurrentPage(page);

    const currentType = searchType;

    if (currentType === "customer") {
      const { data } = await getCustomersSelectList({
        Q: query,
        PageNumber: page,
        PageSize: 5,
      });

      setCustomers(data);
      setTasks(null);
    } else {
      const { data } = await getTasksSelectList({
        Q: query,
        PageNumber: page,
        PageSize: 5,
      });

      setTasks(data as any);
      setCustomers(null);
    }
  };

  const { isPending, onSubmit } = useAbortableCall(
    async (
      e: React.FormEvent<HTMLFormElement>,
      { signal }: { signal: AbortSignal },
    ) => {
      e.preventDefault();

      if (!query) return;

      setCurrentPage(1);

      if (searchType === "customer") {
        const { data } = await getCustomersSelectList(
          {
            Q: query,
            PageNumber: 1,
            PageSize: 5,
          },
          { signal },
        );
        return { type: "customer", data } as SearchResultType;
      } else {
        const { data } = await getTasksSelectList(
          {
            Q: query,
            PageNumber: 1,
            PageSize: 5,
          },
          { signal },
        );
        return { type: "task", data } as SearchResultType;
      }
    },
    (result: SearchResultType | undefined) => {
      if (!result) return;

      if (result.type === "customer") {
        const { data } = result;
        if (data && data.list.length === 1) {
          const customer = data.list[0];
          return handleNavigateToCustomer(customer);
        }
        setCustomers(data);
        setTasks(null);
        setShowList(true);
      } else {
        const { data } = result;
        if (data && data.list.length === 1) {
          const task = data.list[0];
          return handleNavigateToTask(task);
        }
        setTasks(data);
        setCustomers(null);
        setShowList(true);
      }
    },
  );

  const handleQueryChange = (value: string) => {
    if (!value) {
      setCustomers(null);
      setTasks(null);
      setCurrentPage(1);
    }
    setQuery(value);
  };

  const renderResults = () => {
    if (searchType === "customer") {
      if (!customers) return null;

      if (customers.list.length === 0) {
        return (
          <p className="text-center">مشتری با مشخصات وارد شده یافت نشد.</p>
        );
      }

      return (
        <div className="space-y-5 size-full">
          {customers.list.map((c) => (
            <button
              type="button"
              key={c.id}
              className="group flex items-center gap-2.5 cursor-pointer w-full text-right bg-gray-100"
              onClick={() => handleNavigateToCustomer(c)}
            >
              <div className="size-10 rounded-full overflow-hidden shrink-0">
                <img
                  src={getImageSrc(c.picture || "")}
                  alt={c.name}
                  className="object-fill"
                />
              </div>
              <PopoverCol title={c.name} className="group-hover:underline" />
            </button>
          ))}
          {customers.pagination.totalPages > 1 && (
            <div className="flex justify-center mt-10">
              <Pagination
                size="small"
                count={customers.pagination.totalPages}
                page={currentPage}
                onChange={(_, page) => handlePageChange(page)}
              />
            </div>
          )}
        </div>
      );
    } else {
      if (!tasks) return null;

      if (tasks.list.length === 0) {
        return <p className="text-center">تسک با مشخصات وارد شده یافت نشد.</p>;
      }

      return (
        <div className="space-y-3 size-full flex flex-col justify-between">
          {tasks.list.map((t) => (
            <button
              type="button"
              key={t.id}
              className="group flex items-center gap-2.5 cursor-pointer w-full text-right p-2 rounded-sm text-sm bg-gray-100"
              onClick={() => handleNavigateToTask(t)}
            >
              <div className="size-6 rounded-full overflow-hidden shrink-0 bg-gray-100 flex items-center justify-center p-1">
                {t.icon ? (
                  <img
                    src={getImageSrc(t.icon)}
                    alt={t.title}
                    className="object-fill"
                  />
                ) : (
                  <ICONS.Task className="size-5 text-gray-500" />
                )}
              </div>
              <div className="flex flex-col items-start flex-1 min-w-0">
                <PopoverCol
                  title={t.title}
                  className="group-hover:underline font-medium"
                />
                {t.projectName && (
                  <span className="text-xs text-gray-500">{t.projectName}</span>
                )}
              </div>
            </button>
          ))}
          {tasks.pagination.totalPages > 1 && (
            <div className="flex justify-center mt-10">
              <Pagination
                size="small"
                count={tasks.pagination.totalPages}
                page={currentPage}
                onChange={(_, page) => handlePageChange(page)}
              />
            </div>
          )}
        </div>
      );
    }
  };

  return (
    <form
      onSubmit={onSubmit}
      className="relative hidden sm:flex items-center rounded-sm w-full max-w-xl gap-2"
      ref={searchRef}
    >
      <div className="relative w-full">
        <TextFieldUI
          fullWidth
          placeholder={
            searchType === "customer" ? "جستجوی مشتری" : "جستجوی تسک"
          }
          value={query}
          onChange={handleQueryChange}
          onFocus={() => {
            if (
              (searchType === "customer" && customers) ||
              (searchType === "task" && tasks)
            ) {
              setShowList(true);
            }
          }}
          InputProps={{
            className: "bg-primary-darker text-white!",
          }}
        />

        <div className="absolute left-0 top-0 h-full flex items-center justify-center bg-primary-dark rounded-sm border border-primary-darker">
          <div className="relative">
            <select
              value={searchType}
              onChange={(e) => {
                setSearchType(e.target.value as SearchType);
                setQuery("");
                setCustomers(null);
                setTasks(null);
                setShowList(false);
                setCurrentPage(1);
              }}
              className="appearance-none bg-transparent text-gray-200 outline-none text-sm cursor-pointer py-2 pr-3 pl-5 hover:text-white transition-colors font-medium"
              style={{ direction: "rtl" }}
            >
              <option
                value="customer"
                className="bg-primary-dark text-gray-200"
              >
                مشتری
              </option>
              <option value="task" className="bg-primary-dark text-gray-200">
                تسک
              </option>
            </select>

            {/* Custom dropdown arrow */}
            <div className="absolute left-1 top-1/2 -translate-y-1/2 pointer-events-none">
              <svg
                className="w-3 h-3 text-gray-200"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M19 9l-7 7-7-7"
                />
              </svg>
            </div>
          </div>
        </div>
      </div>

      <button
        type="submit"
        className="bg-primary-darker p-3 rounded-sm cursor-pointer text-white hidden"
      >
        <ICONS.Search className="size-4.5" />
      </button>

      {showList && isPending && (
        <div className="w-full min-h-44 border border-gray-300 rounded-sm absolute top-full right-1/2 translate-x-1/2 z-10 bg-gray-50 p-3 flex items-center justify-center gap-2">
          <ICONS.Loader className="size-5.5 animate-spin" />
          درحال دریافت لیست {searchType === "customer" ? "مشتریان" : "تسک‌ها"}
          ...
        </div>
      )}

      {showList && !isPending && (customers !== null || tasks !== null) && (
        <div
          className={cn(
            "w-full h-87.5 min-h-20 border border-gray-300 rounded-sm absolute top-full right-1/2 translate-x-1/2 z-10 bg-gray-50 p-3",
            ((searchType === "customer" && customers?.list.length) ||
              (searchType === "task" && tasks?.list.length)) &&
              "items-start",
          )}
        >
          {renderResults()}
        </div>
      )}
    </form>
  );
};
