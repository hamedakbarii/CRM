import { useMemo } from "react";

interface MentionContentProps {
  html?: string | null;
  className?: string;
}

const sanitizeHtml = (html: string) => {
  const document = new DOMParser().parseFromString(html, "text/html");

  document.body
    .querySelectorAll("script, style, iframe, object, embed")
    .forEach((element) => {
      element.remove();
    });

  document.body.querySelectorAll("*").forEach((element) => {
    [...element.attributes].forEach((attribute) => {
      if (attribute.name.startsWith("on") || attribute.name === "style") {
        element.removeAttribute(attribute.name);
      }
    });

    if (element.tagName === "SPAN" && element.classList.contains("mention")) {
      const id = element.getAttribute("data-id");
      element.setAttribute("class", "mention");
      if (id) element.setAttribute("data-id", id);
    } else if (element.tagName !== "P" && element.tagName !== "BR") {
      const text = document.createTextNode(element.textContent ?? "");
      element.replaceWith(text);
    }
  });

  return document.body.innerHTML;
};

export default function MentionContent({
  html,
  className,
}: MentionContentProps) {
  const content = html?.trim() ?? "";
  const safeHtml = useMemo(
    () => (content.includes("<") ? sanitizeHtml(content) : content),
    [content],
  );

  return (
    <>
      <span
        className={className}
        dangerouslySetInnerHTML={{ __html: safeHtml }}
      />
      <style>{`
        .mention {
          color: #2563eb;
          background-color: #dbeafe;
          border-radius: 0.25rem;
          padding: 0 0.2rem;
          white-space: nowrap;
        }
      `}</style>
    </>
  );
}
