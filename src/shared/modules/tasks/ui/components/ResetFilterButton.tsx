import React, { useCallback, useMemo, ReactNode } from "react";
import { IconButton, Tooltip, CircularProgress } from "@mui/material";
import { cn } from "@/shared/lib";
import localStorageUtils from "@/shared/lib/utils/localStorage";
import { localStoragesName } from "@/shared/constants/enums";
import { useTasksCtx } from "../context/hooks";
import { ICONS } from "@/shared/constants/icons";
import { useConfirm } from "@/app/providers/confirm/useConfirm";

interface ResetFilterButtonProps {
    className?: string;
    children?: ReactNode;
    icon?: ReactNode;
    loadingIndicator?: ReactNode;
    tooltipTitle?: string;
    disabled?: boolean;
}

export const ResetFilterButton: React.FC<ResetFilterButtonProps> = ({
    className,
    children,
    icon = <ICONS.Filter fontSize="small" />,
    loadingIndicator = <CircularProgress size={16} thickness={5} className="text-primary" />,
    tooltipTitle = "پاک کردن فیلترهای این تب",
    disabled: manualDisabled,
}) => {
    const {
        states: { taskFilter, isLoading },
        handlers: { getTasksList },
    } = useTasksCtx();
    const confirm = useConfirm();
    const calculateActiveFilters = (filters: any) => {
        if (!filters || typeof filters !== "object") return 0;

        let count = 0;
        for (const key in filters) {
            const value = filters[key];
            if (key === "showMyTask") continue;

            let isEmpty = false;
            if (value === null || value === undefined || value === "") {
                isEmpty = true;
            } else if (Array.isArray(value)) {
                isEmpty = value.length === 0;
            } else if (typeof value === "object") {
                if (value.from !== undefined || value.to !== undefined) {
                    isEmpty = !value.from && !value.to;
                } else {
                    isEmpty = Object.keys(value).length === 0 ||
                        Object.values(value).every((v: any) =>
                            v === null || v === undefined || v === "" ||
                            (Array.isArray(v) && v.length === 0)
                        );
                }
            }
            if (!isEmpty) count++;
        }
        return count;
    };

    const filterCount = useMemo(() => {
        const data = localStorageUtils.getItem(localStoragesName.taskParamsKey);
        return calculateActiveFilters(data?.filters?.[taskFilter]);
    }, [taskFilter]);

    const handleResetCurrentFilter = useCallback(async () => {
        try {
            await confirm({
                description: "آیا از حذف فیلتر ها اطمینان دارید ؟"
            }).then(async () => {
                await getTasksList({ reset: true });
            })
        } catch (error) {
            console.error("Reset failed:", error);
        }
    }, [getTasksList]);

    const isDisabled = manualDisabled || filterCount === 0 || isLoading;
    const buttonContent = isLoading ? (
        loadingIndicator
    ) : children !== undefined ? (
        children
    ) : (
        icon
    );

    return (
        <Tooltip title={tooltipTitle}>
            <IconButton
                size="small"
                onClick={handleResetCurrentFilter}
                disabled={isDisabled}
                className={cn(
                    className,
                    "text-gray-500 hover:text-primary hover:bg-primary/10 p-1.5 transition-all duration-200",
                    isDisabled && "opacity-50 cursor-not-allowed",
                    isLoading && "animate-pulse"
                )}
            >
                {buttonContent}
            </IconButton>
        </Tooltip>
    );
};