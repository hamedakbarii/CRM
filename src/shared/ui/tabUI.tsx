import { ReactNode } from "react";
import { Tabs, Tab, TabsProps, TabProps } from "@mui/material";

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
        "& .MuiTabs-indicator": {
          display: "flex",
          justifyContent: "center",
          backgroundColor: "transparent",
        },
        "& .MuiTabs-indicatorSpan": {
          maxWidth: 40,
          width: "100%",
          backgroundColor: "#3b82f6",
        },
      }}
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
