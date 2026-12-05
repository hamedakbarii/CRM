import { JSX, MouseEvent, ReactNode, useState } from "react";
import { IconButton, Menu, MenuItem } from "@mui/material";

import { cn } from "@/shared/lib";

import { PopoverCol } from "../../popoverCol";
import { ButtonUI } from "../../buttonUI";
import { TooltipUI } from "../../tooltipUI";

import { Order } from ".";
import { ICONS } from "@/shared/constants/icons";

interface TableHeaderProps<T> {
  title: string | ReactNode;
  sortable?: boolean;
  orderBy?: keyof T;
  disabled?: boolean;
  order?: Order;
  queryDisplayText?: number | string;
  searchComponent?: React.ReactNode;
  onSearch?: () => Promise<void> | void;
  handleOrder?: (value?: string) => void | undefined;
}

export const TableHeader = <T,>(props: TableHeaderProps<T>): JSX.Element => {
  const {
    title,
    sortable = false,
    orderBy = "id",
    order,
    disabled,
    queryDisplayText,
    searchComponent,
    onSearch,
    handleOrder,
  } = props;

  const [anchorEl, setAnchorEl] = useState<HTMLElement | null>(null);
  const open = Boolean(anchorEl);
  const someAttrPassed = [queryDisplayText, searchComponent, onSearch].some(
    (attr) => !!attr,
  );
  const allAttrPassed = [queryDisplayText, searchComponent, onSearch].every(
    (attr) => !!attr,
  );

  const handleClick = (
    event: MouseEvent<HTMLButtonElement, globalThis.MouseEvent>,
  ) => {
    setAnchorEl(event.currentTarget);
  };
  const handleClose = () => {
    setAnchorEl(null);
  };

  const isAsc = order?.orderBy === orderBy ? order?.isAsc : true;

  if (someAttrPassed && !allAttrPassed) {
    console.warn(
      "The column is being passed in the wrong order.(If you wanna pass queryDisplayText attribute you have to pass the searchComponent attribute either)",
    );
  }

  if (sortable) {
    return (
      <span className="flex items-center justify-center gap-2">
        {title}

        <IconButton
          size="small"
          className="group"
          onClick={() => handleOrder && handleOrder(orderBy.toString())}
        >
          {isAsc ? (
            <ICONS.ChevronUp
              size={10}
              className="text-white opacity-50 group-hover:opacity-100 transition"
            />
          ) : (
            <ICONS.ChevronDown
              size={10}
              className="text-white opacity-50 group-hover:opacity-100 transition"
            />
          )}
        </IconButton>
      </span>
    );
  }

  if (searchComponent && queryDisplayText !== undefined && onSearch) {
    return (
      <div className="flex justify-center items-center gap-1.5">
        <span>{title}</span>

        <div className="size-fit relative group">
          <button
            type="button"
            className="flex items-center justify-center"
            onClick={handleClick}
          >
            {!queryDisplayText ? (
              <ICONS.Search
                size={10}
                className={cn(
                  "size-4 opacity-50 transition-opacity duration-300",
                  open && "opacity-100",
                )}
              />
            ) : (
              <div className="text-xs rounded-full bg-black text-white size-5 flex items-center justify-center cursor-pointer">
                {typeof queryDisplayText === "number" ? (
                  <PopoverCol
                    title={queryDisplayText.toLocaleString("fa-IR")}
                    maxLengthValue={3}
                  />
                ) : (
                  <TooltipUI title={`مقدار وارده: ${queryDisplayText}`}>
                    <ICONS.MoreHorizontal />
                  </TooltipUI>
                )}
              </div>
            )}
          </button>
        </div>

        <Menu anchorEl={anchorEl} open={open} onClose={handleClose}>
          <MenuItem className="!w-full min-w-[360px] max-w-[420px] flex justify-between items-center gap-2">
            {searchComponent}

            <ButtonUI
              disabled={disabled}
              onClick={onSearch}
              className="!min-w-fit !p-1.5 !shadow-sm"
            >
              <ICONS.Search />
            </ButtonUI>
          </MenuItem>
        </Menu>
      </div>
    );
  }

  return <span> {title}</span>;
};
