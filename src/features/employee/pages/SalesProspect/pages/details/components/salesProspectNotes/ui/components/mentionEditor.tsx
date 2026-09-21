import { getEmployeeSelectList } from "@/shared/services";
import { useEffect, useRef, useState } from "react";

interface EmployeeOption {
  employeeId: number;
  employeeName: string;
  userId: number;
}

interface MentionEditorProps {
  value?: string;
  onChange: (value: string) => void;
  disabled?: boolean;
  autoFocus?: boolean;
}

const mentionPattern = /(^|\s)@([^\s@]*)$/;

const getHtmlContent = (html: string) => {
  const content = html.trim();
  if (!content) return "";

  return /^<(p|div|ul|ol|blockquote)\b/i.test(content)
    ? content
    : `<p>${content}</p>`;
};

export default function MentionEditor({
  value,
  onChange,
  disabled,
  autoFocus,
}: MentionEditorProps) {
  const editorRef = useRef<HTMLDivElement>(null);
  const rangeRef = useRef<Range | null>(null);
  const requestIdRef = useRef(0);
  const didAutoFocusRef = useRef(false);
  const lastEmittedValueRef = useRef<string | undefined>(undefined);
  const [employees, setEmployees] = useState<EmployeeOption[]>([]);
  const [isListOpen, setIsListOpen] = useState(false);
  const [activeIndex, setActiveIndex] = useState(0);

  useEffect(() => {
    const editor = editorRef.current;
    if (!editor) return;

    const nextValue = value ?? "";
    if (nextValue === lastEmittedValueRef.current) return;
    if (editor.innerHTML !== nextValue) editor.innerHTML = nextValue;
  }, [value]);

  useEffect(() => {
    if (!autoFocus) {
      didAutoFocusRef.current = false;
      return;
    }

    if (didAutoFocusRef.current || !editorRef.current) return;

    const editor = editorRef.current;
    editor.focus();
    const selection = window.getSelection();
    const range = document.createRange();
    range.selectNodeContents(editor);
    range.collapse(false);
    selection?.removeAllRanges();
    selection?.addRange(range);
    didAutoFocusRef.current = true;
  }, [autoFocus]);

  const closeList = () => {
    setIsListOpen(false);
    rangeRef.current = null;
  };

  const findMention = () => {
    const selection = window.getSelection();
    if (!selection?.rangeCount || !selection.anchorNode) return null;

    const textNode = selection.anchorNode;
    if (textNode.nodeType !== Node.TEXT_NODE) return null;

    const text = textNode.textContent?.slice(0, selection.anchorOffset) ?? "";
    const match = text.match(mentionPattern);
    if (!match) return null;

    const range = selection.getRangeAt(0).cloneRange();
    range.setStart(textNode, text.length - match[2].length - 1);
    rangeRef.current = range;
    return match[2];
  };

  const searchEmployees = async (query: string) => {
    const requestId = ++requestIdRef.current;
    try {
      const response = await getEmployeeSelectList({
        Q: query,
        PageNumber: 1,
        PageSize: 20,
      });

      if (requestId !== requestIdRef.current) return;
      setEmployees(response.data?.list ?? []);
      setActiveIndex(0);
      setIsListOpen((response.data?.list.length ?? 0) > 0);
    } catch {
      if (requestId === requestIdRef.current) closeList();
    }
  };

  const handleInput = () => {
    const editor = editorRef.current;
    if (!editor) return;

    const nextValue = getHtmlContent(editor.innerHTML);
    lastEmittedValueRef.current = nextValue;
    onChange(nextValue);
    const query = findMention();
    if (query === null) {
      closeList();
      return;
    }

    void searchEmployees(query);
  };

  const selectEmployee = (employee: EmployeeOption) => {
    const editor = editorRef.current;
    const mentionRange = rangeRef.current;
    if (!editor || !mentionRange) return;

    const mention = document.createElement("span");
    mention.className = "mention";
    mention.dataset.id = String(employee?.userId);
    mention.contentEditable = "false";
    mention.textContent = `@${employee.employeeName}`;

    mentionRange.deleteContents();
    mentionRange.insertNode(mention);
    mentionRange.setStartAfter(mention);
    mentionRange.collapse(true);

    const selection = window.getSelection();
    selection?.removeAllRanges();
    selection?.addRange(mentionRange);
    onChange(getHtmlContent(editor.innerHTML));
    closeList();
    editor.focus();
  };

  const handleKeyDown = (event: React.KeyboardEvent<HTMLDivElement>) => {
    if (!isListOpen || employees.length === 0) {
      if (event.key === "Enter" && !event.shiftKey) {
        event.preventDefault();
        document.execCommand("insertLineBreak");
      }
      return;
    }

    if (event.key === "ArrowDown") {
      event.preventDefault();
      setActiveIndex((index) => (index + 1) % employees.length);
    } else if (event.key === "ArrowUp") {
      event.preventDefault();
      setActiveIndex(
        (index) => (index - 1 + employees.length) % employees.length,
      );
    } else if (event.key === "Enter" || event.key === "Tab") {
      event.preventDefault();
      selectEmployee(employees[activeIndex]);
    } else if (event.key === "Escape") {
      event.preventDefault();
      closeList();
    }
  };

  const handlePaste = (event: React.ClipboardEvent<HTMLDivElement>) => {
    event.preventDefault();
    document.execCommand(
      "insertText",
      false,
      event.clipboardData.getData("text/plain"),
    );
  };

  return (
    <div className="relative w-full">
      <div
        ref={editorRef}
        contentEditable={!disabled}
        suppressContentEditableWarning
        role="textbox"
        aria-multiline="true"
        data-placeholder="متن یادداشت را وارد کنید..."
        className="min-h-14 w-full rounded-md border border-gray-300 bg-white px-3 py-2 text-sm leading-7 outline-none focus:border-gray-500 empty:before:pointer-events-none empty:before:text-gray-400 empty:before:content-[attr(data-placeholder)]"
        onInput={handleInput}
        onKeyDown={handleKeyDown}
        onPaste={handlePaste}
        onBlur={() => window.setTimeout(closeList, 150)}
        onFocus={handleInput}
        aria-label="یادداشت جدید"
      />

      {isListOpen && (
        <div className="absolute right-0 top-full z-20 mt-1 max-h-52 w-full overflow-y-auto rounded-md border border-gray-200 bg-white p-1 shadow-lg">
          {employees.map((employee, index) => (
            <button
              key={employee.employeeId}
              type="button"
              className={`block w-full rounded px-3 py-2 text-right text-sm ${
                index === activeIndex ? "bg-gray-100" : "hover:bg-gray-50"
              }`}
              onMouseDown={(event) => event.preventDefault()}
              onClick={() => selectEmployee(employee)}
            >
              {employee.employeeName}
            </button>
          ))}
        </div>
      )}

      <style>{`
        .mention {
          color: #2563eb;
          background-color: #dbeafe;
          border-radius: 0.25rem;
          padding: 0 0.2rem;
          white-space: nowrap;
        }
      `}</style>
    </div>
  );
}
