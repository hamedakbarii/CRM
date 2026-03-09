"use client";

import { useState } from "react";
import { Popover } from "@mui/material";

import { cn } from "@/shared/lib/utils/cn";

interface PopoverColProps
  extends React.DetailedHTMLProps<
    React.HTMLAttributes<HTMLSpanElement>,
    HTMLSpanElement
  > {
  title: string;
  code?: string;
  maxLengthValue?: number;
  className?: string;
}

const PopoverCol = ({
  title,
  code,
  maxLengthValue = 70,
  className,
  ...props
}: PopoverColProps) => {
  const [anchorEl, setAnchorEl] = useState<HTMLElement | null>(null);
  const handlePopoverOpen = (event: React.MouseEvent<HTMLElement>) =>
    setAnchorEl(event.currentTarget);
  const handlePopoverClose = () => setAnchorEl(null);
  const open = Boolean(anchorEl);

  const renderTitle =
    title.length > maxLengthValue
      ? `${title.slice(0, maxLengthValue)}...`
      : title;

  return (
    <>
      <span
        {...props}
        className={cn(
          "popoverColText noselect",
          title.length > maxLengthValue && "cursor-pointer",
          className
        )}
        onMouseEnter={handlePopoverOpen}
        onMouseLeave={handlePopoverClose}
      >
        {renderTitle}
      </span>
      <Popover
        className="!text-justify"
        sx={{
          pointerEvents:"painted",
        }}
        open={open && title.length > maxLengthValue}
        anchorEl={anchorEl}
        anchorOrigin={{
          vertical: "top",
          horizontal: "center",
        }}
        transformOrigin={{
          vertical: "top",
          horizontal: "center",
        }}
        onClose={handlePopoverClose}
        disableRestoreFocus
      >
        <div className="py-1 px-4 cursor-text">
          {code ? `( ${code} )  ${title}` : title}
        </div>
      </Popover>
    </>
  );
};

export { PopoverCol };
