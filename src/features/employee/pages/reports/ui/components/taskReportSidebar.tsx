import { SidebarFilter } from "@/shared/modules/sidebarFilter";

import type { ITaskReportFilters } from "../utils/taskReportUtils";
import { TaskReportFilters } from "./taskReportFilters";

interface TaskReportSidebarProps {
  filters: ITaskReportFilters;
  disabled?: boolean;
  resetKey?: number;
  hideEmployeeFilter?: boolean;
  onChange: (next: ITaskReportFilters) => void;
  onSearch: () => void;
  onReset: () => void;
}

export const TaskReportSidebar = ({
  filters,
  disabled,
  resetKey,
  hideEmployeeFilter,
  onChange,
  onSearch,
  onReset,
}: TaskReportSidebarProps) => {
  return (
    <SidebarFilter
      disabled={disabled}
      onSearch={onSearch}
      onRemoveFilters={onReset}
    >
      <TaskReportFilters
        key={resetKey}
        filters={filters}
        disabled={disabled}
        hideEmployeeFilter={hideEmployeeFilter}
        onChange={onChange}
      />
    </SidebarFilter>
  );
};
