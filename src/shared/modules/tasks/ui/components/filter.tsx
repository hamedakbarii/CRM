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
  const storedParams = localStorageUtils.getItem(
    localStoragesName.taskParamsKey,
  ) as ITaskParams | undefined;
  const { userInfo } = useAppSelector((s) => s.user);
  const {
    states: { isLoading },
    handlers: { getTasksList },
  } = useTasksCtx();

  const [taskFilter, setTaskFilter] = useState(
    storedParams?.taskFilter ?? TaskFilterType.All,
  );

  const onChange = (taskFilter: TaskFilterType) => {
    switch (taskFilter) {
      case TaskFilterType.All: {
        // فقط taskFilter رو آپدیت کن، هیچ فیلتر دیگه‌ای رو تغییر نده
        const currentParams = localStorageUtils.getItem(
          localStoragesName.taskParamsKey,
        ) as ITaskParams | undefined;

        localStorageUtils.setItem(localStoragesName.taskParamsKey, {
          ...currentParams,
          taskFilter,
          employeeIdFilter: undefined,
          taskStatusFilter: undefined,
        });

        getTasksList({});
        break;
      }
      case TaskFilterType.Mine: {
        if (!userInfo?.employeeId) return;
        const staleParams = localStorageUtils.getItem(
          localStoragesName.taskParamsKey,
        ) as ITaskParams | undefined;
        localStorageUtils.setItem(localStoragesName.taskParamsKey, {
          ...staleParams,
          employeeIdFilter: userInfo.employeeId,
          taskStatusFilter: undefined,
          taskFilter,
        });
        getTasksList({ employeeIds: [userInfo.employeeId] });
        break;
      }
      case TaskFilterType.Done: {
        const staleParams = localStorageUtils.getItem(
          localStoragesName.taskParamsKey,
        ) as ITaskParams | undefined;
        localStorageUtils.setItem(localStoragesName.taskParamsKey, {
          ...staleParams,
          taskStatusFilter: TaskStatus.Completed,
          employeeIdFilter: undefined,
          taskFilter,
        });
        getTasksList({ taskStatus: [TaskStatus.Completed] });
        break;
      }
      case TaskFilterType.IsReviewed: {
        console.log("123123123")
        const staleParams = localStorageUtils.getItem(
          localStoragesName.taskParamsKey,
        ) as ITaskParams | undefined;
        localStorageUtils.setItem(localStoragesName.taskParamsKey, {
          ...staleParams,

          employeeIdFilter: undefined,
          taskFilter,
        });
        getTasksList({ isReviewed: true });
        break;
      }
      default:
        // fallback برای case های دیگه
        const currentParams = localStorageUtils.getItem(
          localStoragesName.taskParamsKey,
        ) as ITaskParams | undefined;
        localStorageUtils.setItem(localStoragesName.taskParamsKey, {
          ...currentParams,
          taskFilter,
        });
        getTasksList({});
        break;
    }
    setTaskFilter(taskFilter);
  };

  return (
    <div className="w-full max-w-lg flex items-center justify-end scale-75 sm:scale-100 -translate-x-4  sm:-translate-x-0">
      <div className="flex items-center gap-1.5 w-full max-w-50">
        <Select
          disabled={isLoading}
          fullWidth
          size="small"
          required
          value={taskFilter}
          onChange={(e) => onChange(e.target.value)}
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