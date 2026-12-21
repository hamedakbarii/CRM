import { SidebarFilter } from "@/shared/modules/sidebarFilter";

import type { IReportEnumCatalog, IReportFilters } from "../utils/reportUtils";
import { BackupReportFilters } from "./backupReportFilters";

interface BackupReportSidebarProps {
  filters: IReportFilters;
  catalog: IReportEnumCatalog;
  disabled?: boolean;
  resetKey?: number;
  onChange: (next: IReportFilters) => void;
  onSearch: () => void;
  onReset: () => void;
}

export const BackupReportSidebar = ({
  filters,
  catalog,
  disabled,
  resetKey,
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
        onChange={onChange}
      />
    </SidebarFilter>
  );
};
