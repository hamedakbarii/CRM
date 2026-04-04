// components/EmployeeFilter.tsx
import React from "react";
import { IGetEmployeesResponse } from "@/features/admin/pages/employees/services/models/employees";
import { Select, MenuItem, FormControl } from "@mui/material";

interface EmployeeFilterProps {
  employeesData: IGetEmployeesResponse | null;
  isLoading: boolean;
  onSelect: (employeeId: number | undefined) => void;
  selectedEmployeeId?: number;
}

export const EmployeeFilter: React.FC<EmployeeFilterProps> = ({
  employeesData,
  isLoading,
  onSelect,
  selectedEmployeeId,
}) => {
  return (
    <div className="flex items-center gap-2">
      <FormControl size="small" fullWidth sx={{ minWidth: 200 }}>
        <Select
          labelId="employee-select-label"
          id="employee-select"
          disabled={isLoading || !employeesData}
          value={selectedEmployeeId ?? ""}
          displayEmpty
          renderValue={(value) => {
            if (!value) {
              return undefined;
            }
            const employee = employeesData?.list.find(
              (emp) => emp.employeeId === value
            );
            return employee?.employeeName || undefined;
          }}
          onChange={(e) => {
            const value = e.target.value;
            onSelect(value ? Number(value) : undefined);
          }}
        >
          {employeesData?.list.map((emp) => (
            <MenuItem key={emp.employeeId} value={emp.employeeId}>
              <div className="flex items-center gap-2">
                <p>{emp.employeeName}</p>
              </div>
            </MenuItem>
          ))}
        </Select>
      </FormControl>
    </div>
  );
};
