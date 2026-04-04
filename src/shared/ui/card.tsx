import { useState } from "react";
import {
  Accordion,
  AccordionDetails,
  AccordionSummary,
  Typography,
} from "@mui/material";

import { cn } from "@/shared/lib";

import { ButtonUI } from "@/shared/ui/buttonUI";

import { ICONS } from "@/shared/constants/icons";

interface CardProps {
  title: string;
  accordion?: boolean;
  className?: string;
  actions?: React.ReactNode;
  children: React.ReactNode;
<<<<<<< HEAD
  filter?: React.ReactNode;
=======
  filter ? : React.ReactNode
>>>>>>> c64fab34f290ac156974281337bd6dd4fd5cd712
}

export const Card = ({
  title,
  accordion,
  className,
  actions,
  children,
<<<<<<< HEAD
  filter,
=======
  filter
>>>>>>> c64fab34f290ac156974281337bd6dd4fd5cd712
}: CardProps) => {
  const [expanded, setExpanded] = useState(true);
  const [isFullScreen, setIsFullScreen] = useState(false);

  if (accordion)
    return (
      <Accordion
        expanded={expanded}
        className={cn(
          "!shadow-sm !border-none",
          isFullScreen &&
            "!fixed !inset-0 !size-full !h-full !bg-white !z-[9999] !m-0"
        )}
        onChange={(_, expanded) => {
          if (isFullScreen) return;

          setExpanded(expanded);
        }}
        sx={{
          ".MuiCollapse-root": {
            height: isFullScreen ? "92% !important" : undefined,
          },
          ".MuiCollapse-wrapper": {
            height: isFullScreen ? "100% !important" : undefined,
          },
          ".MuiAccordion-region": {
            height: isFullScreen ? "100% !important" : undefined,
          },
        }}
      >
        <AccordionSummary expandIcon={<ICONS.ChevronDown />}>
          <div className="w-full flex flex-row justify-between pl-1.5">
            <Typography component="span" className="font-semibold !m-0">
              {title}
            </Typography>
            <ButtonUI
              className="!min-w-fit !h-fit !p-1.5 !bg-transparent disabled:!bg-gray-300/50 opacity-60 hover:opacity-100 !border !border-gray-300 !shadow-sm"
              color="inherit"
              onClick={(e) => {
                e.preventDefault();
                e.stopPropagation();

                setExpanded(true);
                setIsFullScreen((prev) => !prev);
              }}
            >
              <ICONS.Fullscreen className="size-4" />
            </ButtonUI>
          </div>
        </AccordionSummary>
        <AccordionDetails className="p-2 !size-full">
          <hr className="text-gray-300 mb-3" />

          {children}
        </AccordionDetails>
      </Accordion>
    );

  return (
    <div className={cn("border border-gray-200 rounded-sm", className)}>
      <div className="flex justify-between items-center gap-2 pl-4">
<<<<<<< HEAD
        <div className="flex gap-2">
          <h1 className="p-3">{title}</h1>
          {filter}
        </div>

=======
        <h1 className="p-3">{title}</h1>
        {filter}
>>>>>>> c64fab34f290ac156974281337bd6dd4fd5cd712
        {actions}
      </div>
      <hr className="text-gray-300" />
      <div className="p-2 h-5/6">{children}</div>
    </div>
  );
};
