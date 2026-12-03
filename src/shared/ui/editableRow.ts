import { cn } from "@/shared/lib";

export const editableRowClassName = (
  disabled = false,
  className?: string,
) =>
  cn(
    "group flex items-center gap-1 rounded p-1 transition-colors",
    disabled ? "cursor-default" : "cursor-pointer hover:bg-gray-50",
    className,
  );
