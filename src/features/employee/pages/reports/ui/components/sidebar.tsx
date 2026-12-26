import { SidebarFilter } from "@/shared/modules/sidebarFilter";

import type { IDailyReportFilters } from "../utils/employeeReportUtils";
import type { IEnumOption } from "../utils/reportUtils";
import { EmployeeReportFilters } from "./employeeReportFilters";

interface EmployeeReportSidebarProps {
  filters: IDailyReportFilters;
  statusOptions: IEnumOption[];
  disabled?: boolean;
  resetKey?: number;
  showEmployeeFilter?: boolean;
  showStatusFilter?: boolean;
  onChange: (next: IDailyReportFilters) => void;
  onSearch: () => void;
  onReset: () => void;
}

export const EmployeeReportSidebar = ({
  filters,
  statusOptions,
  disabled,
  resetKey,
  showEmployeeFilter,
  showStatusFilter,
  onChange,
  onSearch,
  onReset,
}: EmployeeReportSidebarProps) => {
  return (
    <SidebarFilter
      disabled={disabled}
      onSearch={onSearch}
      onRemoveFilters={onReset}
    >
      <EmployeeReportFilters
        key={resetKey}
        filters={filters}
        statusOptions={statusOptions}
        disabled={disabled}
        showEmployeeFilter={showEmployeeFilter}
        showStatusFilter={showStatusFilter}
        onChange={onChange}
      />
    </SidebarFilter>
  );
};
