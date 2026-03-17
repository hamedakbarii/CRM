const copyToClipboard = async (
  text: string
): Promise<{ isSuccess: boolean }> => {
  try {
    if (navigator.clipboard && window.isSecureContext) {
      await navigator.clipboard.writeText(text);
    } else {
      const textArea = document.createElement("textarea");
      textArea.value = text;
      textArea.style.position = "fixed";
      textArea.style.left = "-9999px";
      document.body.appendChild(textArea);
      textArea.focus();
      textArea.select();
      document.execCommand("copy");
      document.body.removeChild(textArea);
    }
    return { isSuccess: true };
  } catch {
    return { isSuccess: false };
  }
};

export { copyToClipboard };
