"use client";

import {
  Table,
  TableBody,
  TableContainer,
  TableHead,
  TableProps,
  TableHeadProps,
  TableBodyProps,
  TableCellProps,
  TableRowProps,
  TableRow,
  TableCell,
  TableContainerProps,
  Box,
  BoxProps,
  TableFooter,
  Pagination,
  PaginationItem,
  Skeleton,
} from "@mui/material";
import { JSX, ReactNode, useEffect, useRef, useState } from "react";
import _ from "lodash";
import { ColumnItem } from "./columnItem";
import { ButtonUI } from "../../buttonUI";
import { ICONS } from "@/constants/icons";
import { toPersianDigits } from "@/lib/helper/dateTimeHelper";

export interface IColumn<T> {
  title: ReactNode;
  key: string;
  dataIndex?: string | keyof T;
  render?: (value: any, record: T, i: number) => ReactNode;
  width?: number;
  align?: "left" | "center" | "right" | "justify" | "inherit";
  headprops?: TableCellProps;
  bodyprops?: TableCellProps;
  sticky?: boolean;
  sortable?: boolean;
  searchable?: boolean;
  handleOrder?: (a: T, b: T) => number;
}

interface Iprops<T> {
  columns: IColumn<T>[];
  data: T[];
  rowKey: keyof T;
  loading?: boolean;
  boxProps?: BoxProps;
  tableContainerProps?: TableContainerProps;
  tableProps?: TableProps;
  headProps?: TableHeadProps;
  bodyProps?: TableBodyProps;
  headRowProps?: TableRowProps;
  bodyRowProps?: TableRowProps;
  totalCount?: number;
  totalPages?: number;
  pageNumber?: number;
  pageSize?: number;
  caption?: ReactNode;
  tableFooter?: ReactNode;
  selectedRow?: T | null;
  onClick?: (record: T) => void;
  onDoubleClick?: (record: T) => void;
  onPaginationLoad?: (page: number, size: number) => void;
  onAddClick?: () => void;
}

export type Order = {
  orderBy: string | undefined;
  isAsc: boolean;
};

function containPersianChar(str: string) {
  const p = /^[\u0600-\u06FF\s]+$/;

  if (p.test(str)) return true;
  return false;
}

const MuiTable = <T,>(props: Iprops<T>): JSX.Element => {
  const {
    tableProps,
    headProps,
    bodyProps,
    columns,
    data,
    rowKey,
    bodyRowProps,
    headRowProps,
    loading,
    totalCount,
    totalPages,
    pageNumber,
    pageSize,
    tableContainerProps,
    boxProps,
    caption,
    tableFooter,
    selectedRow,
    onPaginationLoad,
    onClick,
    onDoubleClick,
    onAddClick,
  } = props;

  // const [selectedRow, setSelectedRow] = useState<T | null>(null);
  const [searchedData, setSearchedData] = useState<any[]>([]);
  const [order, setOrder] = useState<Order>({
    orderBy: "",
    isAsc: true,
  });
  const TableRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    setSearchedData(data);
  }, [data]);

  // useEffect(() => {
  //   setSelectedRow(null);
  // }, [loading]);

  const calcRightValue = (key: string) => {
    const index = columns.findIndex((x) => x.key === key);

    const revCol = [...columns];

    const result = _(revCol.splice(0, index).filter((x) => x.sticky)).sumBy(
      (x) => x.width ?? 50
    );

    return result;
  };

  const handleClick = (row: any) => {
    // setSelectedRow(row);
    if (onClick) onClick(row);
  };

  const handleDoubleClick = (row: any) => {
    // setSelectedRow(row);
    if (onDoubleClick) onDoubleClick(row);
  };

  const calculateWidth = () => {
    const colsWidth = _(columns).sumBy((x) => x.width ?? 50);
    const tableWidth = TableRef.current?.offsetWidth ?? window.innerWidth;
    return colsWidth >= tableWidth ? colsWidth : "100%";
  };

  const handleSearch = (value: string, dataIndex?: string | keyof T) => {
    try {
      if (!dataIndex || !value) return;

      setSearchedData(
        data.filter((x) => x[dataIndex as keyof T]?.toString()?.includes(value))
      );
    } catch (error) {
      console.error(error);
    }
  };

  const handleOrder = (orderBy: string | undefined) => {
    if (!orderBy) return;

    const newOrder = { orderBy, isAsc: !order.isAsc };
    const defaultOrder = { orderBy: "", isAsc: order.isAsc };

    if (orderBy !== order.orderBy && order.orderBy !== "")
      setOrder(defaultOrder);

    const { isAsc } = order;

    const sorted = [...searchedData].sort((a: any, b: any) => {
      if (containPersianChar(a[orderBy]))
        return isAsc
          ? a[orderBy].localeCompare(b[orderBy], "fa")
          : b[orderBy].localeCompare(a[orderBy], "fa");

      if (orderBy === "birthDate") {
        const date1 = new Date(a[orderBy]).valueOf();
        const date2 = new Date(b[orderBy]).valueOf();

        return isAsc ? date1 - date2 : date2 - date1;
      }

      return isAsc ? a[orderBy] - b[orderBy] : b[orderBy] - a[orderBy];
    });

    setSearchedData(sorted);
    setOrder(newOrder);
  };

  const calculateRenderedRows = () => {
    const pn = pageNumber;
    const ps = pageSize;
    const total = totalCount;

    if (pn == null || ps == null || total == null || total === 0)
      return toPersianDigits(0);

    if (pn > Math.ceil(total / ps)) return toPersianDigits(0);

    const start = (pn - 1) * ps + 1;
    const end = Math.min(pn * ps, total);

    return `${toPersianDigits(start)}-${toPersianDigits(end)}`;
  };

  const classValue = onPaginationLoad
    ? " !absolute top-0 bottom-0 left-0 right-0 !w-full !mb-[55px] overflow-auto rounded-lg"
    : " !absolute top-0 bottom-0 left-0 right-0 !w-full !mb-[5px] overflow-auto rounded-lg";

  return (
    <Box
      ref={TableRef}
      className="!relative h-full min-h-[300px] border border-gray-200 overflow-hidden rounded-lg"
      {...boxProps}
    >
      {/* {loading && (
        <ICONS.Loader className="size-8 animate-spin absolute top-1/2 -translate-y-1/2 right-1/2 translate-x-1/2" />
      )} */}
      <TableContainer className={classValue} {...tableContainerProps}>
        <Table
          className="!relative"
          sx={{ width: calculateWidth }}
          size="small"
          stickyHeader
          {...tableProps}
        >
          {caption && <caption className="!mx-0 !px-0">{caption}</caption>}
          <TableHead {...headProps}>
            {loading ? (
              <TableRow {...headRowProps} className="!w-full">
                {Array.from({ length: 5 }).map((_, index) => (
                  <TableCell
                    key={index}
                    align={"center"}
                    variant="head"
                    className="!px-1 !bg-[#ecf0ff]"
                  >
                    <Skeleton
                      variant="rectangular"
                      className="w-1/3 !h-6 !rounded-sm !mx-auto"
                    />
                  </TableCell>
                ))}
              </TableRow>
            ) : (
              <TableRow {...headRowProps}>
                {columns.map((x) => (
                  <TableCell
                    key={x.key}
                    width={x.width}
                    align={x.align || "center"}
                    sx={{
                      width: x.width,
                      position: x.sticky ? "sticky" : undefined,
                      left: x.sticky ? calcRightValue(x.key) : undefined,
                      top: 0,
                      zIndex: x.sticky ? 10 : 2,
                      backgroundColor: "inherit",
                    }}
                    variant="head"
                    className={"!px-1 !bg-[#ecf0ff] group"}
                    {...x.headprops}
                  >
                    <ColumnItem
                      column={x}
                      order={order}
                      handleSearch={handleSearch}
                      handleOrder={handleOrder}
                    />
                  </TableCell>
                ))}
              </TableRow>
            )}
          </TableHead>
          <TableBody {...bodyProps}>
            {loading ? (
              Array.from({ length: 5 }).map((_, index) => (
                <TableRow
                  key={index}
                  className="cursor-pointer odd:bg-white even:bg-slate-100"
                  sx={{
                    "&.Mui-selected": {
                      backgroundColor: "#e2e8ff !important",
                    },
                  }}
                >
                  {Array.from({ length: 5 }).map((_, index) => (
                    <TableCell key={index}>
                      <Skeleton
                        variant="rectangular"
                        className="!w-1/2 !h-7 mx-auto rounded-sm"
                      />
                    </TableCell>
                  ))}
                </TableRow>
              ))
            ) : searchedData.length ? (
              searchedData.map((row, index) => (
                <TableRow
                  {...bodyRowProps}
                  key={row[rowKey] || `tableRow-${index}`}
                  selected={
                    (selectedRow && selectedRow[rowKey]) === row[rowKey]
                  }
                  className="cursor-pointer odd:bg-white even:bg-slate-100"
                  sx={{
                    "&.Mui-selected": {
                      backgroundColor: "#e2e8ff !important",
                    },
                  }}
                  onClick={() => handleClick(row)}
                  onDoubleClick={() => handleDoubleClick(row)}
                >
                  {columns.map((cell) => (
                    <TableCell
                      className={"!p-2.5 !border-0"}
                      key={cell.key}
                      variant="body"
                      width={cell.width}
                      align={cell.align || "center"}
                      sx={{
                        width: cell.width,
                        left: cell.sticky
                          ? calcRightValue(cell.key)
                          : undefined,
                        position: cell.sticky ? "sticky" : undefined,
                        backgroundColor: "inherit",
                      }}
                      {...cell.bodyprops}
                    >
                      {cell.render
                        ? cell.render(
                            row[cell.dataIndex ?? ""],
                            row,
                            searchedData?.indexOf(row)
                          )
                        : row[cell.dataIndex ?? ""]}
                    </TableCell>
                  ))}
                </TableRow>
              ))
            ) : (
              <TableRow key="No_Data">
                <TableCell colSpan={columns.length} align="center">
                  موردی جهت نمایش وجود ندارد
                </TableCell>
              </TableRow>
            )}

            {onAddClick && (
              <TableRow>
                <TableCell colSpan={columns.length} className="!border-0">
                  <ButtonUI
                    color={"success"}
                    startIcon={<ICONS.Add />}
                    onClick={onAddClick}
                  >
                    افزودن جدید
                  </ButtonUI>
                </TableCell>
              </TableRow>
            )}
          </TableBody>
          {tableFooter && (
            <TableFooter className="!w-full !sticky bottom-0">
              {tableFooter}
            </TableFooter>
          )}
        </Table>
      </TableContainer>
      {loading ? (
        <div className="absolute bottom-1 z-10 bg-gray-50 border-t border-t-gray-200 pt-1 w-full flex flex-col sm:flex-row justify-between items-center sm:px-4 gap-2 sm:gap-0">
          <Skeleton
            variant="rectangular"
            className="w-[130px] !h-5.5 rounded-sm"
          />
          <div className="flex items-center gap-2 ml-2">
            {Array.from({ length: 3 }).map((_, index) => (
              <Skeleton
                key={index}
                variant="rectangular"
                className="!size-8 rounded-sm"
              />
            ))}
          </div>
        </div>
      ) : onPaginationLoad &&
        pageSize != null &&
        pageNumber != null &&
        totalCount != null &&
        totalPages != null ? (
        <div className="absolute bottom-1 z-10 bg-gray-50 border-t border-t-gray-200 pt-1 w-full flex flex-col sm:flex-row justify-between items-center sm:px-4 gap-2 sm:gap-0">
          <p className="text-sm text-gray-700">
            {`نمایش ${calculateRenderedRows()} از ${toPersianDigits(
              totalCount.toLocaleString("fa-IR")
            )} نتیجه`}
          </p>

          <Pagination
            dir="ltr"
            disabled={loading}
            page={pageNumber}
            shape="rounded"
            count={totalPages}
            onChange={(_, pn) => onPaginationLoad(pn, pageSize)}
            color="primary"
            renderItem={(params) => (
              <PaginationItem
                {...params}
                slots={{
                  previous: ICONS.ChevronRight,
                  next: ICONS.ChevronLeft,
                }}
                page={params.page?.toLocaleString("fa-IR")}
              />
            )}
          />
        </div>
      ) : null}
    </Box>
  );
};
export default MuiTable;
