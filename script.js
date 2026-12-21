const NOTICE = `The whole world needs to know Kent is not Gay. He is just a sassy black woman trapped in a white male's body.

Currently places it's been proven he is not gay:
- Wynwood Walls, Miami, FL
- Cadillac Ranch, Amarillo, TX
- Seoul Tower, Seoul, South Korea
- Pirates Cove, Elberta, AL
- Talladega Speedway, Lincoln, AL
- Truist Park, Atlanta, GA`;

const button = document.getElementById("copy-notice");
const status = document.getElementById("copy-status");

function fallbackCopy(text) {
  const area = document.createElement("textarea");
  area.value = text;
  area.setAttribute("readonly", "");
  area.style.position = "fixed";
  area.style.left = "-9999px";
  document.body.appendChild(area);
  area.select();
  const copied = document.execCommand("copy");
  area.remove();
  return copied;
}

button?.addEventListener("click", async () => {
  try {
    if (navigator.clipboard?.writeText) {
      await navigator.clipboard.writeText(NOTICE);
    } else if (!fallbackCopy(NOTICE)) {
      throw new Error("copy failed");
    }
    status.textContent = "Notice copied. Go tell the world.";
  } catch {
    if (fallbackCopy(NOTICE)) {
      status.textContent = "Notice copied. Go tell the world.";
      return;
    }
    status.textContent = "Copy failed. Select the text and share it yourself.";
  }
});
