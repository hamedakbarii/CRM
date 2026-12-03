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
  // TableFooter,
  Skeleton,
  useTheme,
} from "@mui/material";
import React, { JSX, ReactNode, useEffect, useRef, useState } from "react";
import _ from "lodash";
import { ColumnItem } from "./columnItem";
import { ButtonUI } from "../../buttonUI";
import TablePaginationUI from "../pagination/tablePaginationUI";
import { ICONS } from "@/shared/constants/icons";
import { cn } from "@/shared/lib";

export interface IColumn<T> {
  title: ReactNode;
  key: string;
  dataIndex?: string | keyof T;
  disabled?: boolean;
  width?: number;
  align?: "left" | "center" | "right" | "justify" | "inherit";
  headprops?: TableCellProps;
  bodyprops?: TableCellProps;
  sticky?: boolean;
  sortable?: boolean;
  searchable?: boolean;
  queryDisplayText?: number | string;
  searchComponent?: React.ReactNode;
  onSearch?: () => Promise<void> | void;
  render?: (value: any, record: T, i: number) => ReactNode;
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
  showHeader?: boolean;
  disableInternalScroll?: boolean;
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
    showHeader = true,
    disableInternalScroll = false,
    onPaginationLoad,
    onClick,
    onDoubleClick,
    onAddClick,
  } = props;
  const theme = useTheme();

  const [searchedData, setSearchedData] = useState<any[]>([]);
  const [order, setOrder] = useState<Order>({
    orderBy: "",
    isAsc: true,
  });
  const TableRef = useRef<HTMLDivElement | null>(null);
  const [tableWidth, setTableWidth] = useState("100%");

  useEffect(() => {
    setSearchedData(data);
  }, [data]);

  const calcRightValue = (key: string) => {
    const index = columns.findIndex((x) => x.key === key);

    const revCol = [...columns];

    const result = _(revCol.splice(0, index).filter((x) => x.sticky)).sumBy(
      (x) => x.width ?? 50,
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

  const updateTableWidth = () => {
    if (TableRef.current) {
      const colsWidth = _(columns).sumBy((x) => x.width ?? 50);
      const containerWidth = TableRef.current.offsetWidth;
      setTableWidth(colsWidth >= containerWidth ? `${colsWidth}px` : "100%");
    }
  };

  useEffect(() => {
    updateTableWidth(); // Initial calculation

    // Recalculate on window resize
    window.addEventListener("resize", updateTableWidth);
    return () => window.removeEventListener("resize", updateTableWidth); // Cleanup
  }, [columns, data]); // Add columns and data as dependencies if they can change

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

  const classValue = disableInternalScroll
    ? " !relative !w-full !mb-[55px] overflow-visible rounded-lg"
    : onPaginationLoad
      ? " !absolute top-0 bottom-0 left-0 right-0 !w-full !mb-[55px] overflow-auto rounded-lg"
      : " !absolute top-0 bottom-0 left-0 right-0 !w-full !mb-[5px] overflow-auto rounded-lg";

  return (
    <Box
      ref={TableRef}
      {...boxProps}
      className={cn(
        `!relative min-h-[300px] border border-gray-200 rounded-lg ${
          disableInternalScroll ? "!overflow-visible" : "h-full overflow-hidden"
        }`,
        boxProps?.className,
      )}
    >
      <TableContainer className={classValue} {...tableContainerProps}>
        <Table
          className="!relative"
          sx={{
            width: tableWidth,

            "& .MuiTableCell-root": {
              padding: "0px 8px !important",
              lineHeight: 1.2,
              height: "30px !important",
            },
          }}
          size="small"
          stickyHeader
          {...tableProps}
        >
          {caption && <caption className="!mx-0 !px-0">{caption}</caption>}
          {showHeader && (
            <TableHead
              {...headProps}
              sx={{
                "& .MuiTableCell-root": {
                  padding: "0px 8px !important",
                  lineHeight: 1.2,
                  height: "30px !important",
                  fontSize: "12px",
                },
              }}
            >
              {loading ? (
                <TableRow
                  {...headRowProps}
                  className="!w-full"
                  sx={{
                    "& .MuiTableCell-root": {
                      padding: "0px 8px !important",
                      lineHeight: 1.2,
                      height: "30px !important",
                    },
                  }}
                >
                  {Array.from({ length: 5 }).map((_, index) => (
                    <TableCell
                      key={index}
                      align={"center"}
                      variant="head"
                      className="!px-1"
                      style={{
                        backgroundColor: theme.palette.primary.light,
                      }}
                      sx={{
                        "& .MuiTableCell-root": {
                          padding: "0px 8px !important",
                          lineHeight: 1.2,
                          // height: "30px !important",
                        },
                      }}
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
                        backgroundColor: theme.palette.primary.light,
                        padding: 0,

                        "& .MuiTableCell-root": {
                          padding: "0px 8px !important",
                          lineHeight: 1.2,
                          height: "30px !important",
                        },
                      }}
                      variant="head"
                      className={"!px-1 group"}
                      {...x.headprops}
                    >
                      <ColumnItem
                        column={x}
                        order={order}
                        handleOrder={handleOrder}
                      />
                    </TableCell>
                  ))}
                </TableRow>
              )}
            </TableHead>
          )}

          <TableBody
            {...bodyProps}
            sx={{
              "& .MuiTableCell-root": {
                padding: "0px 8px !important",
                lineHeight: 1.2,
                height: "35px !important",
              },
            }}
          >
            {loading ? (
              Array.from({ length: 5 }).map((_, index) => (
                <TableRow
                  key={index}
                  className="cursor-pointer odd:bg-white even:bg-slate-100"
                  sx={{
                    "&.Mui-selected": {
                      backgroundColor: "#afe1ff !important",
                      "& .MuiTableCell-root": {
                        padding: "0px 8px !important",
                        lineHeight: 1.2,
                        height: "30px !important",
                      },
                    },
                  }}
                >
                  {Array.from({ length: 5 }).map((_, index) => (
                    <TableCell
                      key={index}
                      sx={{
                        "& .MuiTableCell-root": {
                          padding: "0px 8px !important",
                          lineHeight: 1.2,
                          height: "30px !important",
                        },
                      }}
                    >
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
                      backgroundColor: "#afe1ff !important",
                      height: "30px !important",

                      "& .MuiTableCell-root": {
                        padding: "0px 8px !important",
                        lineHeight: 1.2,
                        height: "30px !important",
                      },
                    },
                  }}
                  onClick={() => handleClick(row)}
                  onDoubleClick={() => handleDoubleClick(row)}
                >
                  {columns.map((cell) => (
                    <TableCell
                      className={"!p-1 !border-0"}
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

                        "& .MuiTableCell-root": {
                          padding: "0px 8px !important",
                          lineHeight: 1.2,
                          height: "30px !important",
                        },
                      }}
                      {...cell.bodyprops}
                    >
                      {cell.render
                        ? cell.render(
                            row[cell.dataIndex ?? ""],
                            row,
                            searchedData?.indexOf(row),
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
        </Table>
      </TableContainer>
      {tableFooter && (
        <div className="absolute bottom-1 z-10 !py-0 bg-gray-50 border-t border-t-gray-200  w-full flex flex-col sm:flex-row justify-center items-center gap-2 sm:gap-6 translate-y-2">
          {tableFooter}
        </div>
      )}

      {loading ? (
        <div className="absolute bottom-1 z-10 bg-gray-50 border-t border-t-gray-200 py-3 pt-3.5 w-full flex flex-col sm:flex-row justify-center items-center gap-2 sm:gap-6">
          <div className="flex flex-col sm:flex-row gap-2 mr-6">
            <Skeleton
              variant="rectangular"
              className="w-36 !h-6.5 rounded-sm"
            />
            <Skeleton variant="rectangular" className="w-9 !h-6.5 rounded-sm" />
          </div>
          <Skeleton
            variant="rectangular"
            className="w-[135px] !h-6.5 rounded-sm"
          />

          <div className="flex items-center gap-2">
            {Array.from({ length: 4 }).map((_, index) => (
              <Skeleton
                key={index}
                variant="rectangular"
                className="w-8 !h-7.5 rounded-sm"
              />
            ))}
          </div>
        </div>
      ) : onPaginationLoad &&
        pageSize != null &&
        pageNumber != null &&
        totalCount != null &&
        totalPages != null ? (
        <div className="absolute bottom-1 z-10 bg-gray-50 border-t border-t-gray-200 pt-1 w-full flex flex-col sm:flex-row justify-center items-center sm:px-4 gap-2 sm:gap-0">
          <TablePaginationUI
            component="div"
            align="center"
            totalCount={totalCount || 0}
            page={pageNumber - 1}
            rowsPerPage={pageSize}
            onPageChange={onPaginationLoad}
            rowsPerPageOptions={[
              { value: 10, label: (10).toLocaleString("fa-IR") },
              { value: 25, label: (25).toLocaleString("fa-IR") },
              { value: 50, label: (50).toLocaleString("fa-IR") },
              { value: 100, label: (100).toLocaleString("fa-IR") },
            ]}
            labelRowsPerPage="تعداد:"
            sx={{
              direction: "ltr",
              overflow: "hidden",
              minHeight: 36,
              ".MuiTablePagination-toolbar": {
                minHeight: 36,
                padding: 0,
                justifyContent: "center",
                flexWrap: "nowrap",
                gap: "4px",
              },
              ".MuiTablePagination-selectLabel": {
                display: { xs: "none", sm: "block" },
                margin: 0,
                fontSize: "12px",
                whiteSpace: "nowrap",
              },
              ".MuiTablePagination-select": {
                display: { xs: "none", sm: "inline-flex" },
                marginRight: "4px",
                marginLeft: "4px",
                fontSize: "12px",
              },
              ".MuiTablePagination-displayedRows": {
                margin: 0,
                fontSize: "12px",
                whiteSpace: "nowrap",
              },
              ".MuiTablePagination-actions": {
                marginLeft: "4px",
              },
            }}
          />
        </div>
      ) : null}
    </Box>
  );
};
export default MuiTable;
