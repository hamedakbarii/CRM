import { MenuItem, Select } from "@mui/material";
import { useAppSelector } from "@/app/store/hooks/useAppSelector";
import { useTasksCtx } from "../context/hooks";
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
        : `${TaskFilterTypeLabel[v as TaskFilterType]}`,
    value: v as TaskFilterType,
  }));

export const Filter = () => {
  const { userType } = useAppSelector((s) => s.user);
  const isAdmin = userType === 2;
  const { userInfo } = useAppSelector((s) => s.user);
  const {
    states: { isLoading, taskFilter },
    actions: { setTaskFilter },
    handlers: { getTasksList },
  } = useTasksCtx();

  const onChange = (taskFilter: TaskFilterType) => {
    switch (taskFilter) {
      case TaskFilterType.All: {
        const staleParams = localStorageUtils.getItem(
          localStoragesName.taskParamsKey,
        ) as ITaskParams | undefined;
        localStorageUtils.setItem(localStoragesName.taskParamsKey, {
          ...staleParams,
          employeeIdFilter: undefined,
          taskFilter,
        });
        getTasksList({ FilterStatus: TaskFilterType.All });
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
        getTasksList({ FilterStatus: TaskFilterType.Mine });
        break;
      }
      case TaskFilterType.Done: {
        const staleParams = localStorageUtils.getItem(
          localStoragesName.taskParamsKey,
        ) as ITaskParams | undefined;
        localStorageUtils.setItem(localStoragesName.taskParamsKey, {
          ...staleParams,
          // taskStatusFilter: TaskStatus.Completed,
          employeeIdFilter: undefined,
          taskFilter,
        });
        getTasksList({ FilterStatus: TaskFilterType.Done });
        break;
      }
      case TaskFilterType.IsReviewed: {
        const staleParams = localStorageUtils.getItem(
          localStoragesName.taskParamsKey,
        ) as ITaskParams | undefined;
        localStorageUtils.setItem(localStoragesName.taskParamsKey, {
          ...staleParams,

          employeeIdFilter: undefined,
          taskFilter,
        });
        getTasksList({ FilterStatus: TaskFilterType.IsReviewed });
        break;
      }
      case TaskFilterType.InProgress: {
        const staleParams = localStorageUtils.getItem(
          localStoragesName.taskParamsKey,
        ) as ITaskParams | undefined;
        localStorageUtils.setItem(localStoragesName.taskParamsKey, {
          ...staleParams,

          employeeIdFilter: undefined,
          taskFilter,
        });
        getTasksList({ FilterStatus: TaskFilterType.InProgress });
        break;
      }
      case TaskFilterType.Incomplete: {
        const staleParams = localStorageUtils.getItem(
          localStoragesName.taskParamsKey,
        ) as ITaskParams | undefined;
        localStorageUtils.setItem(localStoragesName.taskParamsKey, {
          ...staleParams,

          employeeIdFilter: undefined,
          taskFilter,
        });
        getTasksList({ FilterStatus: TaskFilterType.Incomplete });
        break;
      }
      case TaskFilterType.OverdueTasks: {
        const staleParams = localStorageUtils.getItem(
          localStoragesName.taskParamsKey,
        ) as ITaskParams | undefined;
        localStorageUtils.setItem(localStoragesName.taskParamsKey, {
          ...staleParams,

          employeeIdFilter: undefined,
          taskFilter,
        });
        getTasksList({ FilterStatus: TaskFilterType.OverdueTasks });
        break;
      }
      case TaskFilterType.Registered: {
        // const staleParams = localStorageUtils.getItem(
        //   localStoragesName.taskParamsKey,
        // ) as ITaskParams | undefined;
        // localStorageUtils.setItem(localStoragesName.taskParamsKey, {
        //   ...staleParams,
        //   employeeIdFilter: undefined,
        //   taskFilter,
        // });

        getTasksList({ FilterStatus: TaskFilterType.Registered });
        break;
      }
      default: {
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
    }
    setTaskFilter(taskFilter);
  };

  return (
    <div className="w-full  flex items-center justify-end scale-75 sm:scale-100 -translate-x-4  sm:-translate-x-0">
      <div className="flex items-center gap-1.5 w-full max-w-70">
        <Select
          disabled={isLoading}
          fullWidth
          size="small"
          required
          value={taskFilter}
          onChange={(e) => onChange(e.target.value)}
        >
          {taskFilterOptions
            .filter((o) => !(isAdmin && o.value === TaskFilterType.Mine))
            .map((o) => (
              <MenuItem key={o.label} value={o.value}>
                <div className="flex items-center gap-2 text-xs">
                  <p>{o.label}</p>
                </div>
              </MenuItem>
            ))}
        </Select>
      </div>
    </div>
  );
};
