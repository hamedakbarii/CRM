import { useEffect, useRef, useState } from "react";
import {
  CKEditor,
  CKEditorEventHandlerProp,
  CKEditorProps,
} from "ckeditor4-react";

import { ICONS } from "@/shared/constants/icons";

import "./styles/index.css";

interface RichTextEditorProps
  extends Omit<Partial<CKEditorProps<CKEditorEventHandlerProp>>, "onChange"> {
  disabled?: boolean;
  value: string | null;
  onChange: (v: string | null) => void;
  onSave?: () => Promise<void> | void;
  height?: string;
}

export default function RichTextEditor({
  disabled,
  value,
  onChange,
  onSave,
  height = "300px",
  ...props
}: RichTextEditorProps) {
  const [isLoading, setIsLoading] = useState(true);
  const editorRef = useRef<any>(null);
  const isClearingRef = useRef(false);

  useEffect(() => {
    if (window.CKEDITOR) {
      CKEDITOR.dom.element.prototype.getComputedStyle = function (prop: any) {
        try {
          const win = this.getWindow();
          if (!win || !win.$ || !this.$) return "";
          const styles = win.$.getComputedStyle(this.$, null);
          return styles ? styles.getPropertyValue(prop) : "";
        } catch {
          return "";
        }
      };

      CKEDITOR.editor.prototype.editable = function (a: any) {
        let b = this._.editable;
        if (b && a) return 0;
        if (!arguments.length) return b;

        if (a) {
          b =
            a instanceof CKEDITOR.editable ? a : new CKEDITOR.editable(this, a);
        } else {
          if (b) {
            try {
              if (b.$ && b.$.parentNode) {
                b.detach();
              }
            } catch (e) {
              console.warn("CKEditor detach failed:", e);
            }
          }
          b = null;
        }
        return (this._.editable = b);
      };
    }
  }, []);

  useEffect(() => {
    if (!editorRef.current) return;

    if (value === "" || value === null) {
      isClearingRef.current = true;
      editorRef.current.setData(null);

      setTimeout(() => (isClearingRef.current = false), 50);
    }
  }, [value]);

  const editorConfiguration = {
    language: "fa",
    height: "100px",
    contentsLangDirection: "rtl",
    font_names:
      "B Nazanin;B Zar;B Lotus;B Titr;B Jadid;B Traffic;Mitra;Bodoni;Times New Roman;Tahoma;Arial",

    contentsCss: ["/ckEditor/fonts.css"],

    fontSize_sizes: "12/12px;14/14px;16/16px;18/18px;24/24px;36/36px",

    removePlugins:
      "elementspath,resize,magicline,cloudservices,tableselection",

    extraPlugins: "uploadimage",

    extraAllowedContent: "*(*);*{*}",

    toolbar: [
      {
        name: "clipboard",
        items: ["Undo", "Redo", "-", "Cut", "Copy", "Paste", "PasteText"],
      },

      { name: "editing", items: ["Find", "Replace", "-", "SelectAll"] },

      {
        name: "basicstyles",
        items: [
          "Bold",
          "Italic",
          "Underline",
          "Strike",
          "-",
          "Subscript",
          "Superscript",
          "-",
          "RemoveFormat",
        ],
      },

      {
        name: "paragraph",
        items: [
          "NumberedList",
          "BulletedList",
          "-",
          "Outdent",
          "Indent",
          "-",
          "Blockquote",
        ],
      },

      { name: "direction", items: ["BidiLtr", "BidiRtl"] },

      {
        name: "alignment",
        items: ["JustifyLeft", "JustifyCenter", "JustifyRight", "JustifyBlock"],
      },

      { name: "styles", items: ["Font", "FontSize"] },

      { name: "colors", items: ["TextColor", "BGColor"] },

      { name: "insert", items: ["Table", "HorizontalRule", "SpecialChar"] },

      { name: "links", items: ["Link", "Unlink"] },

      { name: "tools", items: ["Maximize"] },
    ],
  };

  // TODO: Modify the fonts
  return (
    <div className="relative size-full" style={{ minHeight: height }}>
      {/* Loading overlay */}
      {isLoading && (
        <div className="absolute inset-0 z-10 flex items-center justify-center gap-2 rounded-lg border border-gray-200 bg-gray-50">
          <ICONS.Loader className="size-5 animate-spin text-gray-500" />
          <p className="text-sm">در حال آماده‌سازی ویرایشگر...</p>
        </div>
      )}

      <CKEditor
        {...props}
        editorUrl="/ckEditor/ckeditor.js"
        disabled={disabled}
        initData={value}
        config={editorConfiguration}
        style={{ minHeight: height }}
        onInstanceReady={(evt: any) => {
          const editor = evt.editor;
          editorRef.current = editor;

          editor.setKeystroke(
            83,
            () => {
              onSave?.();
              return false;
            },
            { ctrl: true, meta: true }
          );

          setIsLoading(false);
        }}
        onChange={(evt: any) => {
          if (isClearingRef.current) return;

          onChange(evt.editor.getData());
        }}
      />
    </div>
  );
}
