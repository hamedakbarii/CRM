import { useState, useRef, useEffect } from "react";

import { IResBase } from "@/app/config/intereptor/base";
import { getAllSalesProspect } from "@/features/employee/pages/SalesProspect/services";
import { getAllSalesOpportunity } from "@/features/employee/pages/salesOpportunity/services";
import { IGetSalesProspectResponse } from "@/features/employee/pages/SalesProspect/services/types";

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
import { MenuItem, Pagination, Select } from "@mui/material";
import {
  TaskStatus,
  TaskStatusColor,
} from "@/shared/constants/enums/taskStatus";
import { TooltipUI } from "@/shared/ui/tooltipUI";
import {
  TaskTypesIcons,
  TaskTypesLabel,
} from "@/shared/constants/enums/taskType";
import localStorageUtils from "@/shared/lib/utils/localStorage";
import { localStoragesName } from "@/shared/constants/enums";

type SearchType = "customer" | "task" | "salesProspect" | "salesOpportunity";

type CustomerListType = IGetCustomersSelectListResponse["list"][number];
type TaskListType = IGetTasksSelectListResponse["list"][number];
type SalesProspectListType = IGetSalesProspectResponse["data"]["list"][number];
type SalesProspectSearchResponse = IResBase<IGetSalesProspectResponse>;
type SalesOpportunitySearchResponse = IResBase<{
  list: any[];
  pagination: any;
}>;

type SearchResultType =
  | { type: "customer"; data: IGetCustomersSelectListResponse | null }
  | { type: "task"; data: IGetTasksSelectListResponse | null }
  | { type: "salesProspect"; data: SalesProspectSearchResponse | null }
  | { type: "salesOpportunity"; data: SalesOpportunitySearchResponse | null };

export const Searchbar = () => {
  const {
    handlers: { onNavigate },
  } = useTabCtx();

  const storedSearchBarType = localStorageUtils.getItem(
    localStoragesName.searchBarTypeKey,
  );
  const [searchType, setSearchType] = useState<SearchType>(() => {
    return storedSearchBarType ? storedSearchBarType : "customer";
  });
  const [query, setQuery] = useState("");
  const [customers, setCustomers] =
    useState<IGetCustomersSelectListResponse | null>(null);
  const [tasks, setTasks] = useState<IGetTasksSelectListResponse | null>(null);
  const [salesProspects, setSalesProspects] =
    useState<SalesProspectSearchResponse | null>(null);
  const [salesOpportunities, setSalesOpportunities] =
    useState<SalesOpportunitySearchResponse | null>(null);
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
      path: `${EmployeeRoutes.Tasks}/${task.code}`,
    });
    setShowList(false);
  };

  const handleNavigateToSalesProspect = (
    salesProspect: SalesProspectListType,
  ) => {
    const path = EmployeeRoutes.SalesProspectDetails.replace(
      ":salesProspectId",
      String(salesProspect.id),
    );

    onNavigate({
      title: `${EmployeeRoutesLabel[EmployeeRoutes.SalesProspectDetails]} ${salesProspect.title}`,
      path,
    });
    setShowList(false);
  };

  const handleNavigateToSalesOpportunity = (salesOpportunity: any) => {
    const path = EmployeeRoutes.SalesOpportunityDetails.replace(
      ":id",
      String(salesOpportunity.id),
    );

    onNavigate({
      title: `${EmployeeRoutesLabel[EmployeeRoutes.SalesOpportunityDetails]} ${salesOpportunity.title}`,
      path,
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
      setSalesProspects(null);
      setSalesOpportunities(null);
    } else if (currentType === "task") {
      const { data } = await getTasksSelectList({
        Q: query,
        PageNumber: page,
        PageSize: 5,
      });

      setTasks(data as any);
      setCustomers(null);
      setSalesProspects(null);
      setSalesOpportunities(null);
    } else if (currentType === "salesProspect") {
      const response = await getAllSalesProspect({
        Title: query,
        PageNumber: page,
        PageSize: 5,
      });

      setSalesProspects(response);
      setCustomers(null);
      setTasks(null);
      setSalesOpportunities(null);
    } else {
      const response = await getAllSalesOpportunity({
        Title: query,
        PageNumber: page,
        PageSize: 5,
      });

      setSalesOpportunities(response);
      setCustomers(null);
      setTasks(null);
      setSalesProspects(null);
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
      }

      if (searchType === "task") {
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

      if (searchType === "salesProspect") {
        const response = await getAllSalesProspect(
          {
            Title: query,
            PageNumber: 1,
            PageSize: 5,
          },
          { signal },
        );
        return {
          type: "salesProspect",
          data: response,
        } as SearchResultType;
      }

      const response = await getAllSalesOpportunity(
        {
          Title: query,
          PageNumber: 1,
          PageSize: 5,
        },
        { signal },
      );
      return {
        type: "salesOpportunity",
        data: response,
      } as SearchResultType;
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
        setSalesProspects(null);
        setSalesOpportunities(null);
        setShowList(true);
        return;
      }

      if (result.type === "task") {
        const { data } = result;
        if (data && data.list.length === 1) {
          const task = data.list[0];
          return handleNavigateToTask(task);
        }
        setTasks(data);
        setCustomers(null);
        setSalesProspects(null);
        setSalesOpportunities(null);
        setShowList(true);
        return;
      }

      if (result.type === "salesProspect") {
        const { data } = result;
        if (data && data.data?.data?.list?.length === 1) {
          const prospect = data.data.data.list[0];
          return handleNavigateToSalesProspect(prospect);
        }
        setSalesProspects(data);
        setTasks(null);
        setCustomers(null);
        setSalesOpportunities(null);
        setShowList(true);
        return;
      }

      const { data } = result;
      if (data && data.data?.list?.length === 1) {
        const opportunity = data.data.list[0];
        return handleNavigateToSalesOpportunity(opportunity);
      }
      setSalesOpportunities(data);
      setTasks(null);
      setCustomers(null);
      setSalesProspects(null);
      setShowList(true);
    },
  );

  const handleQueryChange = (value: string) => {
    if (!value) {
      setCustomers(null);
      setTasks(null);
      setSalesProspects(null);
      setSalesOpportunities(null);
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
        <div className="space-y-2 size-full">
          {customers.list.map((c) => (
            <button
              type="button"
              key={c.id}
              className="group flex items-center gap-2.5 cursor-pointer w-full text-right bg-gray-100 p-2 text-sm"
              onClick={() => handleNavigateToCustomer(c)}
            >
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
    }

    if (searchType === "task") {
      if (!tasks) return null;

      if (tasks.list.length === 0) {
        return <p className="text-center">تسک با مشخصات وارد شده یافت نشد.</p>;
      }

      return (
        <div className="size-full flex flex-col justify-between">
          <div className="space-y-2">
            {tasks.list.map((t) => (
              <button
                type="button"
                key={t.id}
                className="group flex items-center justify-between cursor-pointer w-full text-right p-2 rounded-sm text-sm bg-gray-100"
                onClick={() => handleNavigateToTask(t)}
              >
                <div className="flex items-center gap-2">
                  <TooltipUI title={TaskTypesLabel[t.type]}>
                    <span>{TaskTypesIcons[t.type]}</span>
                  </TooltipUI>
                  <PopoverCol
                    title={t.title}
                    className="group-hover:underline font-medium"
                  />
                </div>

                <div className="flex items-center gap-2">
                  <span className="text-gray-400">ایجادکننده:</span>
                  <span className="text-gray-400">{t.creatorName}</span>
                  <div
                    className="inline-block size-3.5 rounded-full text-xs font-medium"
                    style={{
                      backgroundColor:
                        TaskStatusColor[t.taskStatus as TaskStatus],
                      color:
                        t.taskStatus === TaskStatus.Pending ||
                        t.taskStatus === TaskStatus.Incomplete
                          ? "#333"
                          : "#fff",
                    }}
                  ></div>
                </div>
              </button>
            ))}
          </div>

          <div className="flex justify-center">
            {tasks.pagination.totalPages > 1 && (
              <div className="mt-10">
                <Pagination
                  size="small"
                  count={tasks.pagination.totalPages}
                  page={currentPage}
                  onChange={(_, page) => handlePageChange(page)}
                />
              </div>
            )}
          </div>
        </div>
      );
    }

    if (searchType === "salesProspect") {
      if (!salesProspects) return null;

      console.log("zzzz", salesProspects);

      if (salesProspects.data?.list?.length === 0) {
        return <p className="text-center">سرنخ با مشخصات وارد شده یافت نشد.</p>;
      }

      return (
        <div className="space-y-2 size-full">
          {salesProspects.data?.list?.map((p) => (
            <button
              type="button"
              key={p.id}
              className="group flex items-center gap-2.5 cursor-pointer w-full text-right bg-gray-100 p-2 text-sm"
              onClick={() => handleNavigateToSalesProspect(p)}
            >
              <PopoverCol title={p.title} className="group-hover:underline" />
            </button>
          ))}
          {salesProspects.data?.data?.pagination?.totalPages &&
            salesProspects.data.data.pagination.totalPages > 1 && (
              <div className="flex justify-center mt-10">
                <Pagination
                  size="small"
                  count={salesProspects.data.data.pagination.totalPages}
                  page={currentPage}
                  onChange={(_, page) => handlePageChange(page)}
                />
              </div>
            )}
        </div>
      );
    }

    if (!salesOpportunities) return null;

    if (salesOpportunities.data?.list?.length === 0) {
      return <p className="text-center">فرصت با مشخصات وارد شده یافت نشد.</p>;
    }

    return (
      <div className="space-y-2 size-full">
        {salesOpportunities.data?.list?.map((o: any) => (
          <button
            type="button"
            key={o.id}
            className="group flex items-center gap-2.5 cursor-pointer w-full text-right bg-gray-100 p-2 text-sm"
            onClick={() => handleNavigateToSalesOpportunity(o)}
          >
            <PopoverCol title={o.title} className="group-hover:underline" />
          </button>
        ))}
        {salesOpportunities.data?.pagination?.totalPages > 1 && (
          <div className="flex justify-center mt-10">
            <Pagination
              size="small"
              count={salesOpportunities.data?.pagination?.totalPages}
              page={currentPage}
              onChange={(_, page) => handlePageChange(page)}
            />
          </div>
        )}
      </div>
    );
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
            searchType === "customer"
              ? "جستجوی مشتری"
              : searchType === "task"
                ? "جستجوی تسک"
                : searchType === "salesProspect"
                  ? "جستجوی سرنخ"
                  : "جستجوی فرصت"
          }
          value={query}
          onChange={handleQueryChange}
          onFocus={() => {
            if (
              (searchType === "customer" && customers) ||
              (searchType === "task" && tasks) ||
              (searchType === "salesProspect" && salesProspects) ||
              (searchType === "salesOpportunity" && salesOpportunities)
            ) {
              setShowList(true);
            }
          }}
          InputProps={{
            className: "bg-primary-darker text-white!",
          }}
        />

        <div className="absolute left-0 top-0 h-full flex items-center justify-center bg-primary-dark rounded-sm border border-green-800">
          <div className="relative">
            <Select
              value={searchType}
              onChange={(e) => {
                setSearchType(() => {
                  localStorageUtils.setItem(
                    localStoragesName.searchBarTypeKey,
                    e.target.value as SearchType,
                  );
                  return e.target.value as SearchType;
                });
                setQuery("");
                setCustomers(null);
                setTasks(null);
                setSalesProspects(null);
                setSalesOpportunities(null);
                setShowList(false);
                setCurrentPage(1);
              }}
              sx={{
                backgroundColor: "#166534",
                color: "#e5e7eb",
                fontSize: "0.875rem",
                fontWeight: 500,
                paddingLeft: "10px",
                paddingRight: "10px",
                minWidth: "100px",
                "& .MuiSelect-select": {
                  paddingTop: "0.625rem",
                  paddingBottom: "0.625rem",
                  paddingRight: "0.75rem !important",
                },
                "&:hover": {
                  color: "white",
                },
                "& .MuiOutlinedInput-notchedOutline": {
                  border: "none",
                },
                "&:focus .MuiOutlinedInput-notchedOutline": {
                  border: "none",
                },
              }}
              MenuProps={{
                sx: {
                  "& .MuiMenuItem-root": {
                    fontSize: "0.875rem",
                    textAlign: "right",
                  },
                  "& .MuiMenuItem-root:hover": {
                    // backgroundColor: "#374151",
                  },
                  "& .Mui-selected": {
                    backgroundColor: "#166534 !important",
                    color: "white",
                  },
                },
              }}
            >
              <MenuItem value="customer">مشتری</MenuItem>
              <MenuItem value="task">تسک</MenuItem>
              <MenuItem value="salesProspect">سرنخ</MenuItem>
              <MenuItem value="salesOpportunity">فرصت</MenuItem>
            </Select>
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
          درحال دریافت لیست{" "}
          {searchType === "customer"
            ? "مشتریان"
            : searchType === "task"
              ? "تسک‌ها"
              : searchType === "salesProspect"
                ? "سرنخ‌ها"
                : "فرصت‌ها"}
          ...
        </div>
      )}

      {showList &&
        !isPending &&
        (customers !== null ||
          tasks !== null ||
          salesProspects !== null ||
          salesOpportunities !== null) && (
          <div
            className={cn(
              "w-full h-87.5 min-h-20 border border-gray-300 rounded-sm absolute top-full right-1/2 translate-x-1/2 z-10 bg-gray-50 p-3",
              ((searchType === "customer" && customers?.list.length) ||
                (searchType === "task" && tasks?.list.length) ||
                (searchType === "salesProspect" &&
                  salesProspects?.data?.data?.list?.length) ||
                (searchType === "salesOpportunity" &&
                  salesOpportunities?.data?.list?.length)) &&
                "items-start",
            )}
          >
            {renderResults()}
          </div>
        )}
    </form>
  );
};
