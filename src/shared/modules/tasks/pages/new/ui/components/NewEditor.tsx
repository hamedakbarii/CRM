import React, { useCallback, useEffect, useRef, useState } from "react";
import Editor from "react-textflux";
import "react-textflux/dist/react-textflux.css";
import { UseControllerReturn } from "react-hook-form";
import "./editor-override.css";

interface INewEditorProps {
  field: UseControllerReturn<any, any>["field"];
  onImagesChange?: (files: any[]) => void;
  initialValue?: string;
  isLessHeight: boolean;
  height?: string;
  uploadImage?: (file: File) => Promise<string>;
}

const MAX_WIDTH = 1200;
const MAX_HEIGHT = 800;
const IMAGE_QUALITY = 0.9;

const NewEditor: React.FC<INewEditorProps> = ({
  field,
  onImagesChange,
  initialValue,
  isLessHeight,
  height,
  uploadImage,
}) => {
  const editorRef = useRef<HTMLDivElement>(null);

  const [previewImage, setPreviewImage] = useState<string | null>(null);

  const handleClick = (e: React.MouseEvent) => {
    const target = e.target as HTMLElement;

    if (target.tagName === "IMG") {
      const src = (target as HTMLImageElement).src;
      setPreviewImage(src);
    }
  };

  // دکمه‌های نوار ابزار react-textflux بدون type هستند و داخل فرم
  // باعث ارسال فرم (submit) می‌شوند؛ جلوگیری از رفتار پیش‌فرض آن‌ها.
  const handleClickCapture = (e: React.MouseEvent) => {
    const target = e.target as HTMLElement;
    if (target.closest(".tf-toolbar button, .tf-toolbar [role='button']")) {
      e.preventDefault();
    }
  };

  const resizeImage = useCallback(async (file: File): Promise<File> => {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();

      reader.onload = (e) => {
        const img = new Image();

        img.onload = () => {
          let width = img.width;
          let height = img.height;

          if (width > MAX_WIDTH) {
            height = (height * MAX_WIDTH) / width;
            width = MAX_WIDTH;
          }

          if (height > MAX_HEIGHT) {
            width = (width * MAX_HEIGHT) / height;
            height = MAX_HEIGHT;
          }

          const canvas = document.createElement("canvas");
          canvas.width = width;
          canvas.height = height;

          const ctx = canvas.getContext("2d");
          ctx?.drawImage(img, 0, 0, width, height);

          canvas.toBlob(
            (blob) => {
              if (!blob) return reject("Compression failed");
              resolve(new File([blob], file.name, { type: "image/jpeg" }));
            },
            "image/jpeg",
            IMAGE_QUALITY,
          );
        };

        img.onerror = reject;
        img.src = e.target?.result as string;
      };

      reader.onerror = reject;
      reader.readAsDataURL(file);
    });
  }, []);

  const processImage = useCallback(
    async (file: File): Promise<string> => {
      const compressed = await resizeImage(file);

      if (uploadImage) {
        return await uploadImage(compressed);
      }

      return await new Promise((resolve, reject) => {
        const reader = new FileReader();
        reader.onload = () => resolve(reader.result as string);
        reader.onerror = reject;
        reader.readAsDataURL(compressed);
      });
    },
    [resizeImage, uploadImage],
  );

  const handleChange = useCallback(
    (newContent: string) => {
      field.onChange(newContent);

      if (onImagesChange) {
        const imgRegex = /<img[^>]+src="([^">]+)"/g;
        const matches = [...newContent.matchAll(imgRegex)];

        const images = matches.map((match, index) => ({
          id: index + 1,
          file: match[1],
          fileName: `image-${index + 1}.jpg`,
        }));

        onImagesChange(images);
      }
    },
    [field, onImagesChange],
  );

  const handlePaste = useCallback(
    async (e: React.ClipboardEvent) => {
      const items = e.clipboardData.items;

      let content = field.value || "";

      let hasImage = false;

      for (let i = 0; i < items.length; i++) {
        const item = items[i];

        if (item.type.startsWith("image/")) {
          hasImage = true;
          const file = item.getAsFile();
          if (!file) continue;

          const url = await processImage(file);
          content += `<img src="${url}" />`;
        }
      }

      if (hasImage) {
        e.preventDefault();
        handleChange(content);
      }
    },
    [processImage, field.value, handleChange],
  );

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
  };

  const handleDrop = useCallback(
    async (e: React.DragEvent) => {
      e.preventDefault();

      const files = Array.from(e.dataTransfer.files).filter((f) =>
        f.type.startsWith("image/"),
      );

      if (!files.length) return;

      let content = field.value || "";

      for (const file of files) {
        const url = await processImage(file);
        content += `<img src="${url}" />`;
      }

      handleChange(content);
    },
    [processImage, field.value, handleChange],
  );

  const handleMediaUpload = useCallback(
    async (file: File, type: "image" | "video") => {
      if (type === "image") {
        const url = await processImage(file);
        return { url, type, name: file.name };
      }

      return { url: URL.createObjectURL(file), type, name: file.name };
    },
    [processImage],
  );

  const currentValue = field.value || initialValue || "";

  useEffect(() => {
    if (!editorRef.current) return;

    const applyHeight = () => {
      const editorArea = editorRef.current?.querySelector<HTMLElement>(
        ".tf-editor-area",
      );
      if (editorArea) {
        editorArea.classList.toggle("lessHeight", isLessHeight);
        editorArea.style.height = height ?? "";
        return true;
      }
      return false;
    };

    if (applyHeight()) return;

    const observer = new MutationObserver(() => {
      if (applyHeight()) observer.disconnect();
    });

    observer.observe(editorRef.current, {
      childList: true,
      subtree: true,
    });

    return () => observer.disconnect();
  }, [isLessHeight, height]);

  return (
    <div
      ref={editorRef}
      className="custom-editor-wrapper"
      onPaste={handlePaste}
      onDragOver={handleDragOver}
      onDrop={handleDrop}
      onClick={handleClick}
      onClickCapture={handleClickCapture}
      onMouseDown={(e) => e.stopPropagation()}
    >
      <Editor
        theme="light"
        value={currentValue}
        onChange={handleChange}
        onMediaUpload={handleMediaUpload}
        placeholder="توضیحات تسک را وارد کنید..."
        placeHolder="توضیحات تسک را وارد کنید..."
        placeholderText="توضیحات تسک را وارد کنید..."
        config={{
          placeholder: "توضیحات تسک را وارد کنید...",
        }}
      />

      {previewImage && (
        <div
          className="image-preview-overlay"
          onClick={() => setPreviewImage(null)}
        >
          <img src={previewImage} className="image-preview" />
        </div>
      )}
    </div>
  );
};

export default NewEditor;
