// components/sidebar/SidebarFilterContainer.tsx
import React, { useRef, useEffect, ReactNode } from "react";
import { ICONS } from "@/shared/constants/icons";
import { ButtonUI } from "@/shared/ui/buttonUI";
import { cn } from "@/shared/lib";

interface SidebarFilterContainerProps {
  isOpen: boolean;
  isMobile: boolean;
  onClose: () => void;
  children: ReactNode;
  className?: string;
}

export const SidebarFilterContainer: React.FC<SidebarFilterContainerProps> = ({
  isOpen,
  isMobile,
  onClose,
  children,
  className,
}) => {
  const sidebarRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (
        isOpen &&
        sidebarRef.current &&
        !sidebarRef.current.contains(event.target as Node)
      ) {
        onClose();
      }
    };

    if (isOpen) {
      document.body.style.overflow = "hidden";
    } else {
      document.body.style.overflow = "";
    }

    document.addEventListener("mousedown", handleClickOutside);
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
      document.body.style.overflow = "";
    };
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  return (
    <>
      {/* Backdrop */}
      <div
        className="fixed inset-0 bg-black/30 z-40 transition-all duration-300 ease-out animate-fade-in"
        onClick={onClose}
      />

      {/* Sidebar Container - اصلاح شده برای RTL */}
      <div
        ref={sidebarRef}
        className={cn(
          "fixed top-[103px] start-0 h-full z-50 transition-all duration-300 ease-out z-[10000]",
          isOpen ? "-translate-x-15" : "-translate-x-full"
        )}
        style={{
          width: isMobile ? "85%" : "25%",
          maxWidth: isMobile ? "320px" : "none",
        }}
      >
        <div className={cn("w-full h-full flex flex-col gap-4 bg-white p-4 shadow-2xl", className)}>
          {/* Close Button - Mobile Only */}
          <div className={cn("flex justify-end mb-2", isMobile ? "flex" : "hidden")}>
            <ButtonUI
              className="w-8 h-8 flex items-center justify-center"
              color="inherit"
              onClick={onClose}
            >
              <ICONS.Close className="w-5 h-5" />
            </ButtonUI>
          </div>

          {children}
        </div>
      </div>
    </>
  );
};