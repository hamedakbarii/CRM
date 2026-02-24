import { Tooltip, TooltipProps } from "@mui/material";

interface ToolTipUIProps extends TooltipProps {}

export const TooltipUI = (props: ToolTipUIProps) => {
  return <Tooltip {...props} arrow />;
};
