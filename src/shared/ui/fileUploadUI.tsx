import { useCallback, useEffect } from "react";
import { FileWithPath, useDropzone } from "react-dropzone";

import fileHelper from "@/shared/lib/helper/fileHelper";
import { cn } from "@/shared/lib/utils/cn";

import { ICONS } from "@/shared/constants/icons";
import { ICustomFile } from "@/shared/constants/types";

interface FileUploadUIProps {
  value: ICustomFile | string | null;
  onChange: (image: ICustomFile | null) => void;
  inputLabel?: React.ReactNode;
  className?: string;
  fullWidth?: boolean;
  disabled?: boolean;
  imageClassName?: string;
  fileWrapperClassName?: string;
  showFileName?: boolean;
}

const BASE_URL =
  import.meta.env.VITE_REACT_APP_API_BASE_URL?.replace(/\/api\/?$/, "") ?? "";

export const FileUploadUI = ({
  value,
  onChange,
  className,
  fullWidth,
  disabled,
  imageClassName,
  fileWrapperClassName,
  showFileName = true,
  inputLabel = 'میتونی عکس را مورد نظر را اینجا بندازی یا روی "انتخاب فایل" کلیک کنی',
}: FileUploadUIProps) => {
  const isValueFile = typeof value !== "string";

  const onDrop = useCallback(
    async (acceptedFiles: FileWithPath[]) => {
      if (acceptedFiles?.length) {
        const acceptedFile = acceptedFiles[0];

        const base64 = ((await fileHelper().toBase64(acceptedFile)) as string)
          .replace("data:image/jpeg;base64,", "")
          .replace("data:image/png;base64,", "")
          .replace("data:application/pdf;base64,", "");

        const result: ICustomFile = {
          name: acceptedFile.name,
          type: acceptedFile.type,
          preview: URL.createObjectURL(acceptedFile),
          base64,
          path: acceptedFile.name,
        };

        return onChange(result);
      }
    },
    [onChange]
  );

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    // ❌ File validation removed
    // accept removed
    // maxSize removed
    // validator removed
    onDrop,
    disabled,
  });

  useEffect(() => {
    if (!value) return;

    return () => {
      if (isValueFile) return URL.revokeObjectURL(value.preview || "");
    };
  }, [value, isValueFile]);

  const removeFile = () => {
    onChange(null);
  };

  const isPdf = isValueFile && value?.type === "application/pdf";
  const url = !isValueFile ? BASE_URL + value : null;

  return (
    <div className="flex justify-center items-center w-full min-h-fit h-full">
      {value ? (
        <div
          className={cn(
            "relative w-full h-full",
            fileWrapperClassName,
            fullWidth && "w-full"
          )}
        >
          {isPdf ? (
            <iframe
              src={value.preview}
              title={value.name}
              className={cn("w-full h-full rounded-md", imageClassName)}
            />
          ) : (
            <div
              className={cn(
                "relative w-36 h-36 rounded-full border-2 border-dashed border-gray-500 shadow-lg overflow-hidden",
                imageClassName
              )}
            >
              {disabled && (
                <div className="w-full h-full absolute inset-0 bg-gray-200/80 z-10" />
              )}

              {isValueFile ? (
                <img
                  src={value.preview}
                  alt={value.name}
                  onLoad={() => URL.revokeObjectURL(value.preview)}
                  className="w-full h-full object-cover"
                />
              ) : url ? (
                <img
                  src={url}
                  alt="image"
                  className="w-full h-full object-cover"
                />
              ) : null}
            </div>
          )}

          <button
            disabled={disabled}
            type="button"
            className="w-7 h-7 cursor-pointer disabled:cursor-not-allowed disabled:bg-gray-300 disabled:text-[#a8afbb] disabled:hover:text-[#a8afbb] border border-gray-400 text-gray-400 bg-primary-400 rounded-full flex justify-center items-center absolute -top-2 right-0 z-10 bg-white hover:bg-rose-500 hover:text-white transition-colors"
            onClick={removeFile}
          >
            <ICONS.Close className="w-5 h-5" />
          </button>

          {showFileName && (
            <p className="mt-2 text-neutral-500 text-[12px] font-medium text-center">
              {isValueFile ? value.name : ""}
            </p>
          )}
        </div>
      ) : (
        <div
          {...getRootProps({
            className: cn(
              "p-6 text-center w-full min-h-[370px] flex items-center justify-center border-2 border-dashed border-gray-400 text-gray-400 rounded-md",
              !disabled &&
                "cursor-pointer hover:text-blue-500 hover:border-blue-500 transition-colors duration-200",
              className
            ),
          })}
        >
          <input {...getInputProps()} disabled={disabled} />
          {isDragActive ? <p>عکس را اینجا بنداز</p> : <p>{inputLabel}</p>}
        </div>
      )}
    </div>
  );
};
