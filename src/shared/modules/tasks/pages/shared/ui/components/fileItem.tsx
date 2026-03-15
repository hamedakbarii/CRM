import { Skeleton } from "@mui/material";

import { TooltipUI } from "@/shared/ui/tooltipUI";

import { ICONS } from "@/shared/constants/icons";

type Item = {
  id: number;
  file: string;
  fileExtension: string;
};

interface FileItemProps {
  item: Item;
  loading?: boolean;
  disabled?: boolean;
  onDelete: (id: number) => void;
}

const BASE_URL =
  import.meta.env.VITE_REACT_APP_API_BASE_URL?.replace(/\/api\/?$/, "") ?? "";

const FileItem = ({ item, disabled, onDelete, loading }: FileItemProps) => {
  const isPDF = item.fileExtension === ".pdf";
  const isFileBase64 = !item.file.startsWith("/");
  const url = isFileBase64
    ? isPDF
      ? "data:application/pdf;base64," + item.file
      : "data:image/png;base64," + item.file
    : BASE_URL + item.file;

  return (
    <div className="relative size-full max-h-40 space-y-1 border border-gray-300 rounded-sm">
      {disabled && <div className="absolute inset-0 bg-gray-100/80 z-20" />}
      <div className="relative w-full h-40 group">
        <div className="absolute left-0 top-2 z-10 flex justify-between  opacity-0 group-hover:opacity-100 group-hover:translate-x-3 transition-all duration-300">
          <div className="flex items-center">
            <TooltipUI title="حذف" placement="bottom">
              <button
                type="button"
                disabled={disabled}
                className="cursor-pointer disabled:bg-gray-100 disabled:text-gray-300 bg-gray-50 text-rose-600 hover:bg-gray-100 p-2 transition-colors duration-300 rounded-sm shadow-sm border border-gray-300"
                onClick={() => onDelete(item.id)}
              >
                <ICONS.Remove className="size-4.5" />
              </button>
            </TooltipUI>
          </div>
        </div>
        {loading && <FileItemSkeleton />}

        {isPDF ? (
          <iframe
            className="size-full rounded-md border border-gray-200"
            title="PDF Preview"
            src={url}
          />
        ) : (
          <img
            className="size-full border object-fill rounded-md"
            src={url}
            alt="TASK_FILE"
          />
        )}
      </div>
    </div>
  );
};

const FileItemSkeleton = () => (
  <div className="relative space-y-1 w-[280px] border border-gray-300 rounded-sm pb-1">
    <Skeleton variant="rectangular" className="!w-full !h-40" />
    <div className="p-1">
      <Skeleton variant="rectangular" className="!w-full !h-10 !rounded-sm" />
    </div>
  </div>
);

export { FileItem, FileItemSkeleton };
