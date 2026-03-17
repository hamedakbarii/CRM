import { ReactNode } from "react";
import { Tabs, Tab, TabsProps, TabProps } from "@mui/material";

import "./styles/index.css";

export interface ITabChildren<L extends string | ReactNode, V>
  extends TabProps {
  label: L;
  value: V;
  disabled?: boolean;
  className?: string;
}

interface TabUIProps<L extends ReactNode, V>
  extends Omit<TabsProps, "children"> {
  tabs: ITabChildren<L, V>[];
  value: V;
  onChange: (e: React.SyntheticEvent<Element, Event>, value: V) => void;
}

export const TabUI = <L extends ReactNode, V>({
  tabs,
  ...props
}: TabUIProps<L, V>) => {
  return (
    <Tabs
      {...props}
      sx={{
        ...props.sx,
        ".material-ui-rtl-j16lzr-MuiButtonBase-root-MuiTab-root.Mui-selected": {
          borderRadius: "10px",
          backgroundColor: "#3b82f6",
          color: "#fff",
        },
        ".material-ui-rtl-nxkknc.Mui-selected": {
          borderRadius: "10px",
          backgroundColor: "#3b82f6",
          color: "#fff",
        },
        ".material-ui-rtl-j16lzr-MuiButtonBase-root-MuiTab-root": {
          borderRadius: "10px",
          background: "#b7cff6",
          color: "#fff",
          margin: "0 2px",
        },
        ".material-ui-rtl-nxkknc": {
          borderRadius: "10px",
          background: "#b7cff6",
          color: "#fff",
          margin: "0 2px",
        },
        "& .MuiTabs-indicator": {
          display: "flex",
          justifyContent: "center",
          backgroundColor: "transparent",
        },
        "& .MuiTabs-indicatorSpan": {
          display: "none",
        },
      }}
      className="!flex !justify-center !items-center"
      slotProps={{
        indicator: {
          children: <span className="MuiTabs-indicatorSpan" />,
        },
      }}
      scrollButtons="auto"
      allowScrollButtonsMobile
      visibleScrollbar
      textColor="primary"
    >
      {tabs.map((tab) => (
        <Tab {...tab} />
      ))}
    </Tabs>
  );
};
