import { SidebarFilter } from "@/shared/modules/sidebarFilter";

import type { IEmployeeReportFilters } from "../utils/employeeReportUtils";
import { EmployeeReportFilters } from "./employeeReportFilters";

interface EmployeeReportSidebarProps {
  filters: IEmployeeReportFilters;
  disabled?: boolean;
  resetKey?: number;
  hideEmployeeFilter?: boolean;
  onChange: (next: IEmployeeReportFilters) => void;
  onSearch: () => void;
  onReset: () => void;
}

export const EmployeeReportSidebar = ({
  filters,
  disabled,
  resetKey,
  hideEmployeeFilter,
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
        disabled={disabled}
        hideEmployeeFilter={hideEmployeeFilter}
        onChange={onChange}
      />
    </SidebarFilter>
  );
};
