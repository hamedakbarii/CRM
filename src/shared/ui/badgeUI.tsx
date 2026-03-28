import { cn } from "@/shared/lib/utils/cn";
import { ReactNode } from "react";

interface BadgeUIProps {
  label: string | ReactNode;
  varriant?:
  | "primary"
  | "primary"
  | "success"
  | "error"
  | "warning"
  | "inherit"
  | "red";
  className?: string;
}

export const BadgeUI = ({ label, varriant, className }: BadgeUIProps) => {
  return (
    <div
      className={cn(
        "w-fit bg-gray-200 text-gray-800 px-2 py-1.5 rounded-sm",
        varriant === "primary" && "bg-[#eef7ff] text-primary",
        varriant === "primary" && "bg-[#ecedfe] text-action",
        varriant === "success" && "bg-[#eefce9] text-[#65d13f]",
        varriant === "error" && "bg-[#fce6dd] text-[#ed7356]",
        varriant === "red" && "bg-red-500 text-white",
        varriant === "warning" && "bg-[#faeebf] text-[#fac800]",
        varriant === "inherit" && "bg-[#f2f2f2] text-gray-600",
        className
      )}
    >
      {label}
    </div>
  );
};
