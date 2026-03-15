import { useCallback, useEffect, useEffectEvent, useState } from "react";
import { FileWithPath, useDropzone } from "react-dropzone";

import fileHelper from "@/shared/lib/helper/fileHelper";
import { cn } from "@/shared/lib/utils/cn";

import { ICONS } from "@/shared/constants/icons";
import { ICustomFile } from "@/shared/constants/types";

interface FileUploadUIProps {
  value: ICustomFile | string | null;
  onChange: (file: ICustomFile | null) => void;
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
  const [previewUrl, setPreviewUrl] = useState<string | null>(null); // State to hold the preview URL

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
          base64,
          path: acceptedFile.name,
        };

        onChange(result);
      }
    },
    [onChange]
  );

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    onDrop,
    disabled,
  });

  const updatePreviewUrl = useEffectEvent((url: string | null) => {
    setPreviewUrl(url);
  });

  useEffect(() => {
    if (isValueFile && value?.base64) {
      const byteCharacters = atob(value.base64);
      const byteNumbers = new Array(byteCharacters.length);
      for (let i = 0; i < byteCharacters.length; i++) {
        byteNumbers[i] = byteCharacters.charCodeAt(i);
      }
      const byteArray = new Uint8Array(byteNumbers);
      const blob = new Blob([byteArray], { type: value.type });
      const url = URL.createObjectURL(blob);
      updatePreviewUrl(url);

      return () => {
        if (url) {
          URL.revokeObjectURL(url);
        }
      };
    } else {
      updatePreviewUrl(null);
    }
  }, [value, isValueFile]);

  const removeFile = () => {
    if (previewUrl) {
      URL.revokeObjectURL(previewUrl);
      setPreviewUrl(null);
    }
    onChange(null);
  };

  const isPdf = isValueFile && value?.type === "application/pdf";
  const imageUrl =
    !isValueFile && typeof value === "string" ? BASE_URL + value : null;

  return (
    <div className="flex justify-center items-center w-full min-h-fit h-full">
      {value ? (
        <div
          className={cn(
            "relative size-full",
            fileWrapperClassName,
            fullWidth && "w-full"
          )}
        >
          {isPdf ? (
            <iframe
              src={previewUrl || imageUrl || undefined}
              title={isValueFile ? value.name : "PDF Document"}
              className={cn("size-full rounded-md", imageClassName)}
            />
          ) : (
            <div
              className={cn(
                "relative size-36 rounded-full border-2 border-dashed border-gray-500 shadow-lg overflow-hidden",
                imageClassName
              )}
            >
              {disabled && (
                <div className="size-full absolute inset-0 bg-gray-200/80 z-10" />
              )}

              {previewUrl ? (
                <img
                  src={previewUrl}
                  alt={isValueFile ? value.name : "Preview Image"}
                  className="size-full object-fill"
                />
              ) : imageUrl ? (
                <img
                  src={imageUrl}
                  alt="image"
                  className="size-full object-fill"
                />
              ) : null}
            </div>
          )}

          <button
            disabled={disabled}
            type="button"
            className="size-7 cursor-pointer disabled:cursor-not-allowed disabled:bg-gray-300 disabled:text-[#a8afbb] disabled:hover:text-[#a8afbb] border border-gray-400 text-gray-400 bg-primary-400 rounded-full flex justify-center items-center absolute -top-2 right-0 z-10 bg-white hover:bg-rose-500 hover:text-white transition-colors"
            onClick={removeFile}
          >
            <ICONS.Close className="size-5" />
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
