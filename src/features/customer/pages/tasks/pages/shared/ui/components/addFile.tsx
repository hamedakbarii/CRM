import { useState } from "react";

import { cn } from "@/shared/lib/utils/cn";

import { TooltipUI } from "@/shared/ui/tooltipUI";
import { FileUploadUI } from "@/shared/ui/fileUploadUI";

import { ICustomFile } from "@/shared/constants/types";
import { ICONS } from "@/shared/constants/icons";

type Item = {
  file: string;
  fileExtension: string;
};

interface AddFileProps {
  disabled?: boolean;
  onAdd: (item: Item) => void;
}

export const AddFile = ({ disabled, onAdd }: AddFileProps) => {
  const [file, setFile] = useState<ICustomFile | null>(null);

  const handleReset = () => {
    setFile(null);
  };

  const handleAdd = () => {
    if (!file) return;

    onAdd({
      file: file.base64,
      fileExtension: `.${(
        file.path.split(".").pop() || "png"
      ).toLocaleLowerCase()}`,
    });

    handleReset();
  };

  return (
    <div className="space-y-1 border border-gray-300 rounded-sm overflow-hidden pb-1">
      <div className={cn("relative h-40 w-full", file && "pt-2.5")}>
        <FileUploadUI
          disabled={disabled}
          value={file}
          onChange={setFile}
          className="text-sm min-h-44"
          imageClassName="size-full rounded-none"
          inputLabel="فایل مورد نظر را اینجا بیندازید"
        />
      </div>

      <div className="w-full mt-8 mb-1 flex items-center justify-center">
        {disabled ? (
          <button
            disabled={true}
            className="disabled:text-gray-300 disabled:hover:text-gray-300"
          >
            <ICONS.Add className="size-7" />
          </button>
        ) : (
          <TooltipUI title="افزودن">
            <button
              disabled={!file}
              className="cursor-pointer disabled:text-gray-300 disabled:hover:text-gray-300 text-green-600 hover:text-green-500 transition-colors duration-300"
              onClick={handleAdd}
            >
              <ICONS.Add className="size-7" />
            </button>
          </TooltipUI>
        )}
      </div>
    </div>
  );
};
