"use client";

import {
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Paper,
  TableProps,
  TableCellProps,
  TableRowProps,
  Box,
} from "@mui/material";
import { ReactNode, useState } from "react";
import { TableVirtuoso, TableComponents } from "react-virtuoso";

export interface IColumn<T> {
  title: ReactNode;
  key: string;
  dataIndex?: string | keyof T;
  width?: number;
  align?: TableCellProps["align"];
  sortable?: boolean;
  searchable?: boolean;
  render?: (value: any, record: T, index: number) => ReactNode;
  headProps?: TableCellProps;
  bodyProps?: TableCellProps;
}

interface VirtualizedMuiTableProps<T> {
  columns: IColumn<T>[];
  data: T[];
  rowKey?: keyof T;
  tableProps?: TableProps;
  headRowProps?: TableRowProps;
  bodyRowProps?: TableRowProps;
  onClick?: (record: T) => void;
  onDoubleClick?: (record: T) => void;
  footer?: ReactNode;
}

export function VirtualizedMuiTable<T>({
  columns,
  data,
  rowKey,
  tableProps,
  headRowProps,
  bodyRowProps,
  onClick,
  onDoubleClick,
}: VirtualizedMuiTableProps<T>) {
  const [selectedRowKey, setSelectedRowKey] = useState<React.Key | null>(null);
  const [sortedData, setSortedData] = useState<T[]>([...data]);
  const [sortConfig, setSortConfig] = useState<{ key?: string; asc: boolean }>({
    key: undefined,
    asc: true,
  });

  // TODO: Uncomment this if virtualization failed
  // useEffect(() => {
  //   setSortedData([...data]);
  // }, [data]);

  const handleSort = (col: IColumn<T>) => {
    if (!col.sortable || !col.dataIndex) return;

    const asc = sortConfig.key === col.key ? !sortConfig.asc : true;
    const sorted = [...sortedData].sort((a, b) => {
      const valA = a[col.dataIndex as keyof T];
      const valB = b[col.dataIndex as keyof T];

      if (typeof valA === "string" && typeof valB === "string") {
        return asc ? valA.localeCompare(valB) : valB.localeCompare(valA);
      }

      if (typeof valA === "number" && typeof valB === "number") {
        return asc ? valA - valB : valB - valA;
      }

      return 0;
    });

    setSortConfig({ key: col.key, asc });
    setSortedData(sorted);
  };

  // TODO: Uncomment this if virtualization failed
  // const VirtuosoComponents: TableComponents<T> = useMemo(
  //   () => ({
  //     Scroller: (props) => (
  //       <TableContainer
  //         component={Paper}
  //         {...props}
  //         className="!shadow-none !border-none "
  //       />
  //     ),
  //     Table: (props) => (
  //       <Table
  //         {...props}
  //         size="small"
  //         stickyHeader
  //         sx={{ tableLayout: "fixed", width: "100%" }}
  //         {...tableProps}
  //       />
  //     ),
  //     TableHead: (props) => <TableHead {...props} />,
  //     TableRow: (props) => (
  //       <TableRow
  //         {...props}
  //         {...bodyRowProps}
  //         hover
  //         key={
  //           rowKey
  //             ? (props.item[rowKey] as React.Key)
  //             : props["data-item-index"]
  //         }
  //         onClick={() => onClick?.(props.item)}
  //         onDoubleClick={() => onDoubleClick?.(props.item)}
  //         sx={{
  //           cursor: onClick || onDoubleClick ? "pointer" : "default",
  //           width: "100%",
  //         }}
  //       />
  //     ),
  //     TableBody: (props) => <TableBody {...props} />,
  //   }),
  //   [tableProps, rowKey, bodyRowProps, onClick, onDoubleClick]
  // );

  const VirtuosoComponents: TableComponents<T> = {
    Scroller: (props) => (
      <TableContainer
        component={Paper}
        {...props}
        className="!shadow-none !border-none "
      />
    ),
    Table: (props) => (
      <Table
        {...props}
        size="small"
        stickyHeader
        sx={{ tableLayout: "fixed", width: "100%" }}
        {...tableProps}
      />
    ),
    TableHead: (props) => <TableHead {...props} />,
    TableRow: (props) => (
      <TableRow
        {...props}
        {...bodyRowProps}
        hover
        key={
          rowKey ? (props.item[rowKey] as React.Key) : props["data-item-index"]
        }
        onClick={() => onClick?.(props.item)}
        onDoubleClick={() => onDoubleClick?.(props.item)}
        sx={{
          cursor: onClick || onDoubleClick ? "pointer" : "default",
          width: "100%",
        }}
      />
    ),
    TableBody: (props) => <TableBody {...props} />,
  };

  const fixedHeaderContent = () => (
    <TableRow {...headRowProps}>
      {columns.map((col) => (
        <TableCell
          key={col.key}
          align={col.align ?? "center"}
          style={col.width ? { width: col.width } : undefined}
          {...col.headProps}
          onClick={() => handleSort(col)}
          sx={{
            cursor: col.sortable ? "pointer" : "default",
            backgroundColor: "#ecf0ff",
          }}
        >
          {col.title}
          {sortConfig.key === col.key ? (sortConfig.asc ? " 🔼" : " 🔽") : ""}
        </TableCell>
      ))}
    </TableRow>
  );

  const rowContent = (index: number, row: T) => {
    const currentKey = rowKey ? (row[rowKey] as React.Key) : index;
    const isSelected = selectedRowKey === currentKey;

    return columns.map((col, index) => (
      <TableCell
        key={col.key}
        align={col.align ?? "center"}
        style={col.width ? { width: col.width } : undefined}
        onClick={() => {
          setSelectedRowKey(currentKey);
          onClick?.(row);
        }}
        sx={{
          cursor: "pointer",
          backgroundColor: isSelected ? "#e2e8ff" : "inherit",
        }}
        {...col.bodyProps}
      >
        {col.render
          ? col.render(row[col.dataIndex as keyof T], row, index)
          : (row[col.dataIndex as keyof T] as ReactNode)}
      </TableCell>
    ));
  };

  return (
    <Box className="relative h-full min-h-[300px] border border-gray-200 rounded-lg overflow-hidden">
      <Paper
        style={{ height: "100%" }}
        className="absolute inset-0 flex flex-col !shadow-none !border-none"
      >
        {sortedData.length > 0 ? (
          <TableVirtuoso
            data={sortedData}
            components={VirtuosoComponents}
            fixedHeaderContent={fixedHeaderContent}
            itemContent={rowContent}
          />
        ) : (
          <TableContainer
            component={Paper}
            sx={{ height: "100%", overflow: "auto" }}
            className="!shadow-none"
          >
            <Table
              size="small"
              stickyHeader
              sx={{ width: "100%" }}
              {...tableProps}
            >
              <TableHead>{fixedHeaderContent()}</TableHead>
              <TableBody>
                <TableRow>
                  <TableCell
                    colSpan={columns.length}
                    align="center"
                    sx={{ py: 2, color: "gray" }}
                  >
                    داده‌ای برای نمایش وجود ندارد
                  </TableCell>
                </TableRow>
              </TableBody>
            </Table>
          </TableContainer>
        )}
      </Paper>
    </Box>
  );
}
