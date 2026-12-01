import { useMemo, useState } from "react";
import { Typography } from "@mui/material";

import { cn } from "@/shared/lib";
import { toPersianDigits } from "@/shared/lib/helper/dateTimeHelper";
import { ICONS } from "@/shared/constants/icons";
import { TextFieldUI } from "@/shared/ui/textFieldUI";

import { IGetEmployeesResponse } from "@/features/admin/pages/employees/services/models/employees";

interface EmployeeListProps {
  employees: IGetEmployeesResponse["list"];
  isLoading: boolean;
  selectedEmployeeId: number | null;
  onSelect: (employeeId: number) => void;
}

export const EmployeeList = ({
  employees,
  isLoading,
  selectedEmployeeId,
  onSelect,
}: EmployeeListProps) => {
  const [search, setSearch] = useState("");

  const filteredEmployees = useMemo(() => {
    const query = search.trim().toLowerCase();

    if (!query) return employees;

    return employees.filter((employee) =>
      employee.employeeName?.toLowerCase().includes(query),
    );
  }, [employees, search]);

  return (
    <div className="flex flex-col h-[calc(100vh-260px)] min-h-[420px] rounded-xl border border-gray-200 bg-white overflow-hidden">
      <div className="space-y-3 border-b border-gray-100 p-3">
        <div className="flex items-center justify-between gap-2">
          <Typography
            variant="subtitle1"
            className="!font-semibold !text-gray-800"
          >
            کارمندان
          </Typography>
          <span className="text-xs text-gray-500">
            {toPersianDigits(employees.length)} نفر
          </span>
        </div>

        <TextFieldUI
          label="جستجوی کارمند"
          placeholder="نام کارمند..."
          value={search}
          onChange={setSearch}
        />
      </div>

      <div className="flex-1 space-y-1 overflow-y-auto p-2">
        {isLoading && (
          <div className="py-8 text-center text-sm text-gray-500">
            در حال دریافت کارمندان...
          </div>
        )}

        {!isLoading && filteredEmployees.length === 0 && (
          <div className="py-8 text-center text-sm text-gray-500">
            کارمندی یافت نشد.
          </div>
        )}

        {!isLoading &&
          filteredEmployees.map((employee) => {
            const isSelected = employee.employeeId === selectedEmployeeId;
            const positionsLabel =
              employee.positions
                ?.map((position) => position.label)
                .filter(Boolean)
                .join("، ") || "-";

            return (
              <button
                key={employee.employeeId}
                type="button"
                onClick={() => onSelect(employee.employeeId)}
                className={cn(
                  "flex w-full items-center justify-between gap-2 rounded-lg px-3 py-2 text-right transition-colors",
                  isSelected
                    ? "bg-primary/10 text-primary"
                    : "text-gray-700 hover:bg-gray-50",
                )}
              >
                <span className="flex min-w-0 items-center gap-2">
                  <ICONS.UserCircle
                    className={cn(
                      "size-5 shrink-0",
                      isSelected ? "text-primary" : "text-gray-400",
                    )}
                  />

                  <span className="flex min-w-0 flex-col">
                    <span className="truncate text-sm font-medium">
                      {employee.employeeName}
                    </span>
                    <span className="truncate text-xs text-gray-500">
                      {positionsLabel}
                    </span>
                  </span>
                </span>

                <ICONS.ChevronLeft
                  className={cn(
                    "size-4 shrink-0",
                    isSelected ? "opacity-100" : "opacity-40",
                  )}
                />
              </button>
            );
          })}
      </div>
    </div>
  );
};
