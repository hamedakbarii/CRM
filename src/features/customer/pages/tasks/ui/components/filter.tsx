/* eslint-disable prefer-const */
import { useState } from "react";
import { MenuItem, Select } from "@mui/material";

import { useAppSelector } from "@/app/store/hooks/useAppSelector";
import { useTasksCtx } from "../context/hooks";

import { TaskStatus } from "@/shared/constants/enums/taskStatus";
import localStorageUtils from "@/shared/lib/utils/localStorage";
import { localStoragesName } from "@/shared/constants/enums";
import {
  ITaskParams,
  TaskFilterType,
  TaskFilterTypeLabel,
} from "../context/interface";

const taskFilterOptions = Object.entries(TaskFilterType)
  .filter(([, v]) => typeof v === "number")
  .map(([, v]) => ({
    label:
      v === TaskFilterType.All
        ? TaskFilterTypeLabel[v as TaskFilterType]
        : `تسک‌های ${TaskFilterTypeLabel[v as TaskFilterType]}`,
    value: v as TaskFilterType,
  }));

export const Filter = () => {
  const { userInfo } = useAppSelector((s) => s.user);

  const {
    states: { isLoading },
    handlers: { getTasksList },
  } = useTasksCtx();

  const getStoredParams = (): ITaskParams =>
    (localStorageUtils.getItem(
      localStoragesName.taskParamsKey,
    ) as ITaskParams) || {};

  const setStoredParams = (params: ITaskParams) => {
    localStorageUtils.setItem(localStoragesName.taskParamsKey, params);
  };

  const [taskFilter, setTaskFilter] = useState(
    getStoredParams().taskFilter ?? TaskFilterType.All,
  );

  const applyFilter = (filter: TaskFilterType) => {
    const prevParams = getStoredParams();

    let newParams: ITaskParams = {
      ...prevParams,
      taskFilter: filter,
    };

    switch (filter) {
      case TaskFilterType.All: {
        newParams.employeeIdFilter = undefined;
        break;
      }

      case TaskFilterType.Mine: {
        if (!userInfo?.employeeId) return;

        newParams.employeeIdFilter = userInfo.employeeId;
        break;
      }

      case TaskFilterType.Done: {
        newParams.taskStatusFilter = TaskStatus.Completed;
        break;
      }
    }

    setStoredParams(newParams);

    getTasksList({
      employeeIds: newParams.employeeIdFilter
        ? [newParams.employeeIdFilter]
        : undefined,
      taskStatus: newParams.taskStatusFilter
        ? [newParams.taskStatusFilter]
        : undefined,
    });

    setTaskFilter(filter);
  };

  return (
    <div className="w-full max-w-lg flex items-center justify-end">
      <div className="flex items-center gap-1.5 w-full max-w-50">
        <Select
          disabled={isLoading}
          fullWidth
          size="small"
          required
          value={taskFilter}
          onChange={(e) => applyFilter(e.target.value as TaskFilterType)}
        >
          {taskFilterOptions.map((o) => (
            <MenuItem key={o.label} value={o.value}>
              <div className="flex items-center gap-2">
                <p>{o.label}</p>
              </div>
            </MenuItem>
          ))}
        </Select>
      </div>
    </div>
  );
};
