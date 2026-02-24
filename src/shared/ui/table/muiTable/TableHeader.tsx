import { JSX, ReactNode, useEffect, useState } from "react";
import { IconButton } from "@mui/material";
import { Order } from ".";
import { ICONS } from "@/shared/constants/icons";

interface TableHeaderProps<T> {
  title: string | ReactNode;
  sortable?: boolean;
  orderBy?: keyof T;
  order?: Order;
  handleOrder?: (value: string) => void | undefined;
  searchable?: boolean;
  onSearch?: (value: string) => void;
}

export const TableHeader = <T,>(props: TableHeaderProps<T>): JSX.Element => {
  const {
    handleOrder,
    title,
    sortable = false,
    orderBy = "id",
    order,
    onSearch,
    searchable,
  } = props;

  const [openSearch, setOpenSearch] = useState(false);

  useEffect(() => {
    if (!openSearch && onSearch) onSearch("");
  }, [openSearch]);

  const isAsc = order?.orderBy === orderBy ? order?.isAsc : true;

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

  if (searchable && onSearch) {
    return (
      <div className="flex items-center justify-center gap-2 w-full">
        {!openSearch && <span> {title}</span>}

        <IconButton
          size="small"
          className="!text-white"
          onClick={() => setOpenSearch((prev) => !prev)}
        >
          {openSearch ? <ICONS.Close /> : <ICONS.Search />}
        </IconButton>
      </div>
    );
  }

  return <span> {title}</span>;
};
