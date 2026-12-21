import { SidebarFilter } from "@/shared/modules/sidebarFilter";

import type { IReportEnumCatalog, IReportFilters } from "../utils/reportUtils";
import { BackupReportFilters } from "./backupReportFilters";

interface BackupReportSidebarProps {
  filters: IReportFilters;
  catalog: IReportEnumCatalog;
  disabled?: boolean;
  resetKey?: number;
  hideEmployeeFilter?: boolean;
  onChange: (next: IReportFilters) => void;
  onSearch: () => void;
  onReset: () => void;
}

export const BackupReportSidebar = ({
  filters,
  catalog,
  disabled,
  resetKey,
  hideEmployeeFilter,
  onChange,
  onSearch,
  onReset,
}: BackupReportSidebarProps) => {
  return (
    <SidebarFilter
      disabled={disabled}
      onSearch={onSearch}
      onRemoveFilters={onReset}
    >
      <BackupReportFilters
        key={resetKey}
        filters={filters}
        catalog={catalog}
        disabled={disabled}
        hideEmployeeFilter={hideEmployeeFilter}
        onChange={onChange}
      />
    </SidebarFilter>
  );
};
