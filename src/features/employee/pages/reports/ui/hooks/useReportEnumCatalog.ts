import { useEffect, useState } from "react";

import {
  getBackupLocationTypeOptions,
  getBackupStatusTypeOptions,
  getBackupTypeOptions,
  getDailyReportStatusOptions,
} from "../../services";
import {
  EMPTY_REPORT_ENUM_CATALOG,
  type IEnumOption,
  type IReportEnumCatalog,
} from "../utils/reportUtils";

interface UseReportEnumCatalogOptions {
  includeStatuses?: boolean;
}

const toEnumOptions = (payload: any): IEnumOption[] => {
  const raw = payload?.value ?? payload?.data;
  if (!Array.isArray(raw)) return [];

  return raw
    .filter((item: any) => item && typeof item === "object")
    .map((item: any) => ({
      value: item.key,
      label: String(item.label ?? ""),
    }))
    .filter((item) => item.value !== undefined && item.value !== null);
};

export const useReportEnumCatalog = ({
  includeStatuses = false,
}: UseReportEnumCatalogOptions = {}) => {
  const [catalog, setCatalog] = useState<IReportEnumCatalog>(
    EMPTY_REPORT_ENUM_CATALOG,
  );

  useEffect(() => {
    let isActive = true;

    const load = (
      request: Promise<any>,
      key: keyof IReportEnumCatalog,
      errorLabel: string,
    ) => {
      request
        .then((res) => {
          if (!isActive) return;
          const options = toEnumOptions(res);
          if (options.length === 0) return;
          setCatalog((prev) => ({ ...prev, [key]: options }));
        })
        .catch((error) => {
          console.error(`ERROR_IN_GET_${errorLabel}`, error);
        });
    };

    load(
      getBackupTypeOptions({ silent: true }),
      "backupTypes",
      "BACKUP_TYPES",
    );
    load(
      getBackupLocationTypeOptions({ silent: true }),
      "backupLocations",
      "BACKUP_LOCATION_TYPES",
    );
    load(
      getBackupStatusTypeOptions({ silent: true }),
      "backupStatuses",
      "BACKUP_STATUS_TYPES",
    );

    if (includeStatuses) {
      load(
        getDailyReportStatusOptions({ silent: true }),
        "reportStatuses",
        "DAILY_REPORT_STATUSES",
      );
    }

    return () => {
      isActive = false;
    };
  }, [includeStatuses]);

  return catalog;
};
