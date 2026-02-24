import { useState } from "react";
import { Menu, MenuItem } from "@mui/material";

import { TableHeader } from "./TableHeader";

import { IColumn, Order } from ".";
import { ICONS } from "@/shared/constants/icons";

interface ColumnItemProps<T> {
  column: IColumn<T>;
  order: Order;
  handleOrder: (orderBy: string | undefined) => void;
  handleSearch: (value: string, key: string, dataIndex?: string) => void;
}

export const ColumnItem = <T,>({
  column,
  order,
  handleOrder,
  handleSearch,
}: ColumnItemProps<T>) => {
  const [anchorEl, setAnchorEl] = useState<null | HTMLElement>(null);

  const open = Boolean(anchorEl);

  // const handleOpen = (event: React.MouseEvent<HTMLElement>) => {
  //   setAnchorEl(event.currentTarget);
  // };

  const handleClose = () => {
    setAnchorEl(null);
  };
  return (
    <>
      <div className="relative">
        <TableHeader
          title={column.title}
          orderBy={column.dataIndex?.toString()}
          handleOrder={() => handleOrder(column.dataIndex?.toString())}
          sortable={column.sortable}
          order={order}
          searchable={column.searchable}
          onSearch={(value) =>
            handleSearch(value, column.key, column.dataIndex?.toString())
          }
        />
      </div>
      <Menu anchorEl={anchorEl} open={open} onClose={handleClose}>
        <MenuItem
          className="!flex !justify-start !gap-5 !w-44"
          sx={{
            padding: "0 10px !important",
          }}
          onClick={() => handleClose()}
        >
          <ICONS.Settings color="primary" />
          <span className="text-sm text-gray-600">تنظیمات ستون‌ها</span>
        </MenuItem>
      </Menu>
    </>
  );
};
