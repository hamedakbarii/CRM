import React, { ReactNode } from "react";
import { Tabs, Tab, TabsProps, TabProps, useTheme } from "@mui/material";
import useMediaQuery from "@mui/material/useMediaQuery";

export interface ITabChildren<L extends string | ReactNode, V> extends TabProps {
  label: L;
  value: V;
  disabled?: boolean;
  className?: string;
}

interface TabUIProps<L extends ReactNode, V> extends Omit<TabsProps, "children"> {
  tabs: ITabChildren<L, V>[];
  value: V;
  onChange: (e: React.SyntheticEvent<Element, Event>, value: V) => void;
}

export const TabUI = <L extends ReactNode, V>({
  tabs,
  ...props
}: TabUIProps<L, V>) => {
  const theme = useTheme();
  
  // رسپانسیو: تشخیص اندازه صفحه
  const isMobile = useMediaQuery(theme.breakpoints.down("sm"));
  const isTablet = useMediaQuery(theme.breakpoints.between("sm", "md"));
  const isDesktop = useMediaQuery(theme.breakpoints.up("md"));

  // محاسبه اندازه‌ها بر اساس اندازه صفحه
  const getTabStyles = () => {
    if (isMobile) {
      return {
        minWidth: "auto",
        minHeight: "36px",
        padding: "4px 10px",
        fontSize: "0.7rem",
        margin: "0 2px",
      };
    }
    if (isTablet) {
      return {
        minWidth: "auto",
        minHeight: "40px",
        padding: "6px 14px",
        fontSize: "0.8rem",
        margin: "0 3px",
      };
    }
    return {
      minWidth: "100px",
      minHeight: "44px",
      padding: "8px 20px",
      fontSize: "0.875rem",
      margin: "0 4px",
    };
  };

  const tabStyles = getTabStyles();

  return (
    <Tabs
      {...props}
      // اصلاح: variant معتبر
      variant={isMobile || isTablet ? "scrollable" : "standard"}
      // اصلاح: scrollButtons معتبر
      scrollButtons={isMobile ? "auto" : true}
      allowScrollButtonsMobile
      textColor="primary"
      sx={{
        ...props.sx,
        // استایل کانتینر
        minHeight: isMobile ? "40px" : "48px",
        width: "100%",
        display: "flex",
        
        // استایل لیست تب‌ها - استفاده از CSS برای center کردن
        "& .MuiTabs-flexContainer": {
          justifyContent: isDesktop ? "center" : "flex-start",
          flexWrap: isMobile ? "nowrap" : "wrap",
          gap: isMobile ? "4px" : "0",
        },
        
        // استایل تب‌های غیرفعال
        "& .MuiTab-root": {
          borderRadius: "10px",
          background: "#b7cff6",
          color: "#fff",
          textTransform: "none",
          fontWeight: 500,
          transition: "all 0.2s ease-in-out",
          ...tabStyles,
          "&:hover": {
            background: "#9ec5f5",
            transform: isMobile ? "none" : "scale(1.02)",
          },
          "&:focus": {
            outline: "none",
          },
          "&.Mui-disabled": {
            opacity: 0.5,
            background: "#e0e0e0",
            color: "#9e9e9e",
          },
        },
        
        // استایل تب انتخاب شده
        "& .MuiTab-root.Mui-selected": {
          backgroundColor: "#3b82f6",
          color: "#fff",
          boxShadow: isDesktop 
            ? "0 4px 12px rgba(59, 130, 246, 0.4)" 
            : "none",
          "&:hover": {
            background: "#2563eb",
          },
        },
        
        // مخفی کردن indicator
        "& .MuiTabs-indicator": {
          display: "none",
        },
        
        // استایل دکمه‌های scroll
        "& .MuiTabs-scrollButtons": {
          color: "#3b82f6",
          width: isMobile ? "28px" : "40px",
          "&.Mui-disabled": {
            opacity: 0.3,
          },
        },
        
        // استایل scrollbar در موبایل
        ...(isMobile && {
          "& .MuiTabs-scrollButtons + div": {
            margin: "0 4px",
          },
        }),
      }}
    >
      {tabs.map((tab, index) => (
        <Tab
          key={typeof tab.value === "string" ? tab.value : index}
          {...tab}
        />
      ))}
    </Tabs>
  );
};