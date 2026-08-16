import { createElement } from "./dom.js";

const WARNING_ICON =
  '<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M12 9v4M12 17h.01M10.29 3.86 1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0Z"/></svg>';

export function confirmDialog({
  title = "Are you sure?",
  message = "",
  confirmText = "Confirm",
  cancelText = "Cancel",
  danger = true,
} = {}) {
  return new Promise((resolve) => {
    const overlay = createElement("div", { className: "modal-overlay" });
    const cancelBtn = createElement("button", {
      className: "btn btn--secondary",
      attrs: { type: "button" },
      text: cancelText,
    });
    const confirmBtn = createElement("button", {
      className: `btn ${danger ? "btn--danger" : "btn--primary"}`,
      attrs: { type: "button" },
      text: confirmText,
    });

    const modal = createElement("div", { className: "modal", attrs: { role: "alertdialog", "aria-modal": "true" } }, [
      createElement("div", { className: "modal__header" }, [
        createElement("div", { className: "modal__icon", html: WARNING_ICON }),
        createElement("div", { className: "modal__title", text: title }),
      ]),
      createElement("div", { className: "modal__body", text: message }),
      createElement("div", { className: "modal__footer" }, [cancelBtn, confirmBtn]),
    ]);

    overlay.appendChild(modal);
    document.body.appendChild(overlay);

    function close(result) {
      overlay.remove();
      document.removeEventListener("keydown", onKeydown);
      resolve(result);
    }

    function onKeydown(event) {
      if (event.key === "Escape") close(false);
    }

    cancelBtn.addEventListener("click", () => close(false));
    confirmBtn.addEventListener("click", () => close(true));
    overlay.addEventListener("click", (event) => {
      if (event.target === overlay) close(false);
    });
    document.addEventListener("keydown", onKeydown);
    confirmBtn.focus();
  });
}
