const button = document.getElementById("copy-notice");
const status = document.getElementById("copy-status");
const notice = document.getElementById("notice-text");

function getOfficialNotice() {
  return (notice?.innerText || "").trim();
}

function fallbackCopy(text) {
  const area = document.createElement("textarea");
  area.value = text;
  area.setAttribute("readonly", "");
  area.style.position = "fixed";
  area.style.top = "0";
  area.style.left = "0";
  area.style.opacity = "0";
  document.body.appendChild(area);
  area.focus();
  area.select();
  area.setSelectionRange(0, text.length);
  const copied = document.execCommand("copy");
  area.remove();
  return copied;
}

function selectNotice() {
  if (!notice) return;
  const range = document.createRange();
  range.selectNodeContents(notice);
  const selection = window.getSelection();
  selection.removeAllRanges();
  selection.addRange(range);
}

button?.addEventListener("click", async () => {
  const text = getOfficialNotice();
  if (!text) {
    status.textContent = "Copy failed. Select the text and share it yourself.";
    return;
  }

  try {
    if (navigator.clipboard?.writeText) {
      await navigator.clipboard.writeText(text);
    } else if (!fallbackCopy(text)) {
      throw new Error("copy failed");
    }
    status.textContent = "Notice copied. Go tell the world.";
  } catch {
    if (fallbackCopy(text)) {
      status.textContent = "Notice copied. Go tell the world.";
      return;
    }
    selectNotice();
    status.textContent = "Copy failed. The full notice is selected — press Ctrl+C.";
  }
});
