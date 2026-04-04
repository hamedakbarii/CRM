// components/EmployeeFilter.tsx
import React from "react";
import { IGetEmployeesResponse } from "@/features/admin/pages/employees/services/models/employees";

interface EmployeeFilterProps {
  employeesData: IGetEmployeesResponse | null;
  isLoading: boolean;
  onSelect: (employeeId: number | undefined) => void;
}

export const EmployeeFilter: React.FC<EmployeeFilterProps> = ({
  employeesData,
  isLoading,
  onSelect,
}) => {
  return (
    <div className="flex items-center gap-2">
      <label htmlFor="employee-select" className="text-sm font-medium text-gray-700">
        فیلتر کارمند:
      </label>
      <select
        id="employee-select"
        disabled={isLoading || !employeesData}
        onChange={(e) => {
          const value = e.target.value;
          onSelect(value ? Number(value) : undefined);
        }}
        className="h-9 rounded-md border border-input bg-transparent px-3 py-1 text-sm shadow-sm transition-colors focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring disabled:cursor-not-allowed disabled:opacity-50"
      >
        <option value="">همه کارمندان</option>
        {employeesData?.list.map((emp) => (
          <option key={emp.employeeId} value={emp.employeeId}>
            {emp.employeeName}
          </option>
        ))}
      </select>
    </div>
  );
};