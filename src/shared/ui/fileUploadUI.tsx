import { useCallback, useEffect, useEffectEvent, useState, useMemo } from "react";
import { FileWithPath, useDropzone } from "react-dropzone";
import fileHelper from "@/shared/lib/helper/fileHelper";
import { cn } from "@/shared/lib/utils/cn";
import { ICONS } from "@/shared/constants/icons";
import { ICustomFile } from "@/shared/constants/types";

interface FileUploadUIProps {
  value: ICustomFile[] | ICustomFile | string | null;
  onChange: (files: ICustomFile[] | ICustomFile | null) => void;
  inputLabel?: React.ReactNode;
  className?: string;
  fullWidth?: boolean;
  disabled?: boolean;
  imageClassName?: string;
  maxFiles?: number;
  showFileName?: boolean;
  multiple?: boolean;
}

const BASE_URL = import.meta.env.VITE_REACT_APP_API_BASE_URL?.replace(/\/api\/?$/, "") ?? "";

export const FileUploadUI = ({
  value,
  onChange,
  className,
  fullWidth,
  disabled,
  imageClassName,
  maxFiles = 5,
  showFileName = true,
  multiple = false,
  inputLabel = "فایل‌ها را بکشید یا کلیک کنید",
}: FileUploadUIProps) => {
  const [previewUrls, setPreviewUrls] = useState<string[]>([]);

  // ✅ تشخیص single/multiple mode
  const isMultipleMode = multiple || Array.isArray(value);
  const files = useMemo(() => {
    if (Array.isArray(value)) return value;
    if (value) return [value as ICustomFile];
    return [];
  }, [value]);

  // ✅ onDrop برای multiple/single
  const onDrop = useCallback(async (acceptedFiles: FileWithPath[]) => {
    if (disabled || acceptedFiles.length === 0) return;

    const newFilesPromises = acceptedFiles.map(async (file) => {
      const base64 = (await fileHelper().toBase64(file)) as string;
      return {
        name: file.name,
        type: file.type,
        base64: base64.replace(/^data:.+;base64,/, ""),
        path: file.name,
      } as ICustomFile;
    });

    const newFiles = await Promise.all(newFilesPromises);

    if (isMultipleMode) {
      // ✅ Multiple: append to existing
      const updatedFiles = [...files, ...newFiles].slice(0, maxFiles);
      onChange(updatedFiles);
    } else {
      // Single: replace
      onChange(newFiles[0]);
    }
  }, [onChange, disabled, files, isMultipleMode, maxFiles]);

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    onDrop,
    disabled,
    multiple,
    maxFiles,
  });

  // ✅ Generate previews
  useEffect(() => {
    const urls: string[] = [];
    files.forEach((file) => {
      if (file.base64) {
        urls.push(`data:${file.type};base64,${file.base64}`);
      }
    });
    setPreviewUrls(urls);
  }, [files]);

  // ✅ Remove file
  const removeFile = (index: number) => {
    if (isMultipleMode) {
      const newFiles = files.filter((_, i) => i !== index);
      onChange(newFiles.length ? newFiles : null);
    } else {
      onChange(null);
    }
  };

  // ✅ Single file render (قدیمی)
  if (!isMultipleMode && files[0]) {
    const file = files[0];
    const isPdf = file.type === "application/pdf";
    return (
      <div className={cn("relative size-full", fullWidth && "w-full")}>
        {isPdf ? (
          <iframe src={previewUrls[0]} className={cn("size-full", imageClassName)} />
        ) : (
          <img src={previewUrls[0]} className={cn("size-full object-fill", imageClassName)} />
        )}
        <button
          type="button"
          disabled={disabled}
          onClick={() => removeFile(0)}
          className="absolute -top-2 right-0 z-10 size-7 bg-white border rounded-full flex items-center justify-center hover:bg-red-500 hover:text-white transition-all"
        >
          <ICONS.Close className="size-4" />
        </button>
        {showFileName && (
          <p className="mt-2 text-xs text-center text-gray-500">{file.name}</p>
        )}
      </div>
    );
  }

  // ✅ Multiple files render
  return (
    <div className={cn("w-full space-y-3", className)}>
      {/* Files List */}
      {files.length > 0 && (
        <div className="space-y-2 max-h-80 overflow-y-auto">
          {files.map((file, index) => (
            <div
              key={index}
              className="relative flex items-center gap-3 p-3 border rounded-lg bg-gray-50"
            >
              <div className="flex-shrink-0 w-12 h-12 rounded overflow-hidden bg-gray-200">
                {file.type.startsWith("image/") ? (
                  <img
                    src={previewUrls[index]}
                    alt={file.name}
                    className="w-full h-full object-cover"
                  />
                ) : (
                  <div className="w-full h-full flex items-center justify-center bg-blue-100">
                    <ICONS.File className="w-6 h-6 text-blue-600" />
                  </div>
                )}
              </div>

              <div className="flex-1 min-w-0">
                <p className="text-sm font-medium truncate">{file.name}</p>
                <p className="text-xs text-gray-500">
                  {Math.round((file.base64.length * 3 / 4) / 1024)} KB
                </p>
              </div>

              <button
                type="button"
                disabled={disabled}
                onClick={() => removeFile(index)}
                className="p-1 text-gray-400 hover:text-red-500 hover:bg-red-50 rounded-full transition-all disabled:opacity-50"
              >
                <ICONS.Close className="w-4 h-4" />
              </button>
            </div>
          ))}
        </div>
      )}

      {/* Dropzone */}
      {(files.length === 0 || files.length < maxFiles) && (
        <div
          {...getRootProps({
            className: cn(
              "p-8 border-2 border-dashed rounded-lg text-center transition-all",
              !disabled
                ? "border-gray-300 hover:border-blue-400 hover:bg-blue-50 text-gray-500 cursor-pointer"
                : "border-gray-200 bg-gray-50 text-gray-400 cursor-not-allowed",
              fullWidth && "w-full"
            ),
          })}
        >
          <input {...getInputProps()} />
          <div className="space-y-1">
            {isDragActive ? (
              <p className="text-lg font-medium text-blue-600">فایل‌ها را رها کنید</p>
            ) : (
              <>
                <ICONS.File className="w-12 h-12 mx-auto text-gray-400" />
                <p className="text-sm">{inputLabel}</p>
                {files.length > 0 && (
                  <p className="text-xs text-gray-500">
                    {maxFiles - files.length} فایل دیگر می‌توانید اضافه کنید
                  </p>
                )}
              </>
            )}
          </div>
        </div>
      )}
    </div>
  );
};