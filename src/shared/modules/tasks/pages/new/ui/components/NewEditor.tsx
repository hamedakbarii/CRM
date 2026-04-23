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
}

const NewEditor: React.FC<INewEditorProps> = ({
  field,
  onImagesChange,
  initialValue,
  isLessHeight,
}) => {
  const editorRef = useRef<HTMLDivElement>(null);
  const [editorReady, setEditorReady] = useState(false);

  const resizeImage = useCallback(
    (file: File, maxWidth: number, maxHeight: number): Promise<string> => {
      return new Promise((resolve, reject) => {
        const reader = new FileReader();
        reader.onload = (e) => {
          const img = new Image();
          img.onload = () => {
            let width = img.width;
            let height = img.height;

            if (width > maxWidth) {
              height = (height * maxWidth) / width;
              width = maxWidth;
            }

            if (height > maxHeight) {
              width = (width * maxHeight) / height;
              height = maxHeight;
            }

            const canvas = document.createElement("canvas");
            canvas.width = width;
            canvas.height = height;

            const ctx = canvas.getContext("2d");
            ctx?.drawImage(img, 0, 0, width, height);

            const resizedBase64 = canvas.toDataURL("image/jpeg", 0.8);
            resolve(resizedBase64);
          };
          img.onerror = reject;
          img.src = e.target?.result as string;
        };
        reader.onerror = reject;
        reader.readAsDataURL(file);
      });
    },
    [],
  );

  const handleMediaUpload = useCallback(
    async (file: File, type: "image" | "video") => {
      if (type === "image") {
        const resizedBase64 = await resizeImage(file, 500, 400);
        return { url: resizedBase64, type, name: file.name };
      }

      const toBase64 = (file: File): Promise<string> => {
        return new Promise((resolve, reject) => {
          const reader = new FileReader();
          reader.onload = () => resolve(reader.result as string);
          reader.onerror = reject;
          reader.readAsDataURL(file);
        });
      };

      const base64 = await toBase64(file);
      return { url: base64, type, name: file.name };
    },
    [resizeImage],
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
          fileExtension: ".jpg",
        }));
        onImagesChange(images);
      }
    },
    [field, onImagesChange],
  );

  const currentValue = field.value || initialValue || "";

  useEffect(() => {
    if (!editorRef.current) return;

    const applyHeight = () => {
      const editorArea = editorRef.current?.querySelector(".tf-editor-area");
      if (editorArea) {
        if (isLessHeight) {
          editorArea.classList.add("lessHeight");
        } else {
          editorArea.classList.remove("lessHeight");
        }
        return true;
      }
      return false;
    };

    if (applyHeight()) {
      setEditorReady(true);
      return;
    }

    const observer = new MutationObserver(() => {
      if (applyHeight()) {
        setEditorReady(true);
        observer.disconnect();
      }
    });

    observer.observe(editorRef.current, {
      childList: true,
      subtree: true,
    });

    return () => {
      observer.disconnect();
    };
  }, [isLessHeight]);

  useEffect(() => {
    if (editorReady) {
      const editorArea = editorRef.current?.querySelector(".tf-editor-area");
      if (editorArea) {
        if (isLessHeight) {
          editorArea.classList.add("lessHeight");
        } else {
          editorArea.classList.remove("lessHeight");
        }
      }
    }
  }, [editorReady, isLessHeight]);

  return (
    <div
      ref={editorRef}
      className="custom-editor-wrapper"
      onClick={(e) => e.stopPropagation()}
      onMouseDown={(e) => e.stopPropagation()}
    >
      <Editor
        theme="light"
        value={currentValue}
        onChange={handleChange}
        onMediaUpload={handleMediaUpload}
        placeholder="توضیحات تسک را وارد کنید..."
      />
    </div>
  );
};

export default NewEditor;
