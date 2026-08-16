import { createElement } from "./dom.js";

const ICONS = {
  success: '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M20 6 9 17l-5-5"/></svg>',
  error: '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="10"/><path d="M15 9l-6 6M9 9l6 6"/></svg>',
  warning: '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M12 9v4M12 17h.01M10.29 3.86 1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0Z"/></svg>',
};

function getRegion() {
  let region = document.querySelector(".toast-region");
  if (!region) {
    region = createElement("div", { className: "toast-region", attrs: { role: "status", "aria-live": "polite" } });
    document.body.appendChild(region);
  }
  return region;
}

export function showToast(message, type = "success", duration = 3500) {
  const region = getRegion();
  const toast = createElement("div", { className: `toast toast--${type}` }, [
    createElement("span", { className: "toast__icon", html: ICONS[type] || ICONS.success }),
    createElement("span", { className: "toast__message", text: message }),
  ]);

  const closeBtn = createElement("button", {
    className: "toast__close",
    attrs: { type: "button", "aria-label": "Close notification" },
    html: '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M18 6 6 18M6 6l12 12"/></svg>',
  });
  closeBtn.addEventListener("click", () => toast.remove());
  toast.appendChild(closeBtn);

  region.appendChild(toast);
  window.setTimeout(() => toast.remove(), duration);
}

const FLASH_KEY = "video_admin_flash_toast";

export function setFlashToast(message, type = "success") {
  sessionStorage.setItem(FLASH_KEY, JSON.stringify({ message, type }));
}

export function consumeFlashToast() {
  const raw = sessionStorage.getItem(FLASH_KEY);
  if (!raw) return;
  sessionStorage.removeItem(FLASH_KEY);
  try {
    const { message, type } = JSON.parse(raw);
    showToast(message, type);
  } catch {
    /* ignore malformed flash payload */
  }
}
