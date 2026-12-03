import { ICONS } from "@/shared/constants/icons";
import {
  Box,
  IconButton,
  TablePagination,
  TablePaginationProps,
  useTheme,
} from "@mui/material";
import { TablePaginationActionsProps } from "@mui/material/TablePaginationActions";

import { FC } from "react";

interface IProps extends Omit<
  TablePaginationProps,
  "rowsPerPageOptions" | "count" | "page" | "rowsPerPage" | "onPageChange"
> {
  totalCount: number;
  page: number;
  rowsPerPage: number;
  onPageChange: (page: number, rowsPerPage: number) => void;
  rowsPerPageOptions?: Array<number | { value: number; label: string }>;
}
function TablePaginationActions(props: TablePaginationActionsProps) {
  const theme = useTheme();
  const { count, page, rowsPerPage, onPageChange } = props;

  const handleFirstPageButtonClick = (
    event: React.MouseEvent<HTMLButtonElement>,
  ) => {
    onPageChange(event, 0);
  };

  const handleBackButtonClick = (
    event: React.MouseEvent<HTMLButtonElement>,
  ) => {
    onPageChange(event, page - 1);
  };

  const handleNextButtonClick = (
    event: React.MouseEvent<HTMLButtonElement>,
  ) => {
    onPageChange(event, page + 1);
  };

  const handleLastPageButtonClick = (
    event: React.MouseEvent<HTMLButtonElement>,
  ) => {
    onPageChange(event, Math.max(0, Math.ceil(count / rowsPerPage) - 1));
  };

  return (
    <Box sx={{ flexShrink: 0, ml: 1, direction: "rtl" }}>
      <IconButton
        size="small"
        disabled={page >= Math.ceil(count / rowsPerPage) - 1}
        onClick={handleLastPageButtonClick}
        aria-label="first page"
      >
        {theme.direction === "rtl" ? (
          <ICONS.ChevronFirst size={20} />
        ) : (
          <ICONS.ChevronLast size={20} />
        )}
      </IconButton>
      <IconButton
        size="small"
        disabled={page >= Math.ceil(count / rowsPerPage) - 1}
        onClick={handleNextButtonClick}
        aria-label="previous page"
      >
        {theme.direction == "rtl" ? (
          <ICONS.ArrowLeft size={20} />
        ) : (
          <ICONS.ArrowRight size={20} />
        )}
      </IconButton>
      <IconButton
        size="small"
        onClick={handleBackButtonClick}
        disabled={page === 0}
        aria-label="next page"
      >
        {theme.direction === "rtl" ? (
          <ICONS.ArrowRight size={20} />
        ) : (
          <ICONS.ArrowLeft size={20} />
        )}
      </IconButton>
      <IconButton
        size="small"
        onClick={handleFirstPageButtonClick}
        disabled={page === 0}
        aria-label="last page"
      >
        {theme.direction === "rtl" ? (
          <ICONS.ChevronLast size={20} />
        ) : (
          <ICONS.ChevronFirst size={20} />
        )}
      </IconButton>
    </Box>
  );
}

const TablePaginationUI: FC<IProps> = ({
  totalCount,
  onPageChange,
  rowsPerPageOptions,
  page,
  rowsPerPage,
  ...props
}) => {
  const getOptionValue = (option: number | { value: number; label: string }) =>
    typeof option === "number" ? option : option.value;

  // MUI فقط مقادیری را نمایش می‌دهد که در لیست گزینه‌ها باشند.
  // اگر اندازه صفحه‌ی برگشتی از سرور در لیست نباشد (مثلاً ۲۰)، مقدار سلکت خالی می‌شود؛
  // پس همان مقدار را به گزینه‌ها اضافه می‌کنیم تا «تعداد» همیشه نمایش داده شود.
  const normalizedRowsPerPageOptions = (() => {
    if (!rowsPerPageOptions?.length || !Number.isFinite(rowsPerPage))
      return rowsPerPageOptions;

    const options = [...rowsPerPageOptions];

    if (!options.some((option) => getOptionValue(option) === rowsPerPage)) {
      options.push({
        value: rowsPerPage,
        label: rowsPerPage.toLocaleString("fa-IR"),
      });
    }

    return options.sort((a, b) => getOptionValue(a) - getOptionValue(b));
  })();

  const calculateLabel = ({
    from,
    to,
    count,
  }: {
    from: number;
    to: number;
    count: number;
  }) => {
    const totalPages =
      rowsPerPage > 0 ? Math.max(1, Math.ceil(totalCount / rowsPerPage)) : 1;
    const currentPage = Math.min(Math.max(page + 1, 1), totalPages);

    if (!totalCount) {
      return <span className="text-xs">نمایش ۰ از ۰ نتیجه</span>;
    }

    const range =
      count === -1
        ? `نمایش ${from.toLocaleString("fa-IR")} تا ${to.toLocaleString(
            "fa-IR",
          )} از بیشتر از ${to.toLocaleString("fa-IR")} نتیجه`
        : `نمایش ${from.toLocaleString("fa-IR")} تا ${to.toLocaleString(
            "fa-IR",
          )} از ${count.toLocaleString("fa-IR")} نتیجه`;

    return (
      <span className="inline-flex items-center gap-2 text-xs">
        <span>{range}</span>
        <span className="text-gray-400">|</span>
        <span className="text-gray-600">
          {`صفحه ${currentPage.toLocaleString("fa-IR")} از ${totalPages.toLocaleString(
            "fa-IR",
          )}`}
        </span>
      </span>
    );
  };

  return (
    <TablePagination
      count={totalCount}
      page={page}
      rowsPerPage={rowsPerPage}
      onPageChange={(_, newPage) => onPageChange(newPage, rowsPerPage)}
      onRowsPerPageChange={(e) => onPageChange(0, parseInt(e.target.value, 10))}
      labelDisplayedRows={calculateLabel}
      rowsPerPageOptions={normalizedRowsPerPageOptions}
      ActionsComponent={TablePaginationActions}
      {...props}
    />
  );
};
export default TablePaginationUI;
