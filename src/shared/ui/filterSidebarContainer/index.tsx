import React, { useRef, useEffect, ReactNode } from "react";
import { ICONS } from "@/shared/constants/icons";
import { ButtonUI } from "@/shared/ui/buttonUI";
import { cn } from "@/shared/lib";

interface SidebarFilterContainerProps {
  isOpen?: boolean;
  isMobile: boolean;
  onClose?: () => void;
  children: ReactNode;
  className?: string;
  alwaysVisible?: boolean;
}

export const SidebarFilterContainer: React.FC<SidebarFilterContainerProps> = ({
  isOpen = false,
  isMobile,
  onClose,
  children,
  className,
  alwaysVisible = false,
}) => {
  const sidebarRef = useRef<HTMLDivElement>(null);
  const showSidebar =
    alwaysVisible || (isOpen && !isMobile) || (isOpen && isMobile);

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (
        showSidebar &&
        onClose &&
        sidebarRef.current &&
        !sidebarRef.current.contains(event.target as Node)
      ) {
        onClose();
      }
    };

    if (isMobile && showSidebar) {
      document.body.style.overflow = "hidden";
    } else {
      document.body.style.overflow = "";
    }

    if (showSidebar && isMobile) {
      document.addEventListener("mousedown", handleClickOutside);
    }

    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
      document.body.style.overflow = "";
    };
  }, [showSidebar, isMobile, onClose]);

  if (!showSidebar && isMobile) return null;

  const sidebarClass = cn(
    "fixed top-[103px] bottom-0 start-0 z-50 transition-all duration-300 ease-out",
    showSidebar ? "-translate-x-15" : "translate-x-full",
  );

  return (
    <>
      {showSidebar && (
        <div
          className="fixed inset-0 bg-black/30 z-40 transition-all duration-300 ease-out animate-fade-in"
          onClick={onClose}
        />
      )}

      <div
        ref={sidebarRef}
        className={sidebarClass}
        style={{
          width: isMobile ? "85%" : "25%",
          maxWidth: isMobile ? "320px" : "400px",
        }}
      >
        <div
          className={cn(
            "w-full h-full min-h-0 flex flex-col gap-4 overflow-hidden bg-white p-4 shadow-2xl rounded-r-lg",
            className,
          )}
        >
          {/* Close Button */}
          {isMobile && (
            <div className="flex justify-end mb-2">
              <ButtonUI
                className="w-8 h-8 flex items-center justify-center"
                color="inherit"
                onClick={onClose}
              >
                <ICONS.Close className="w-5 h-5" />
              </ButtonUI>
            </div>
          )}

          {children}
        </div>
      </div>
    </>
  );
};
