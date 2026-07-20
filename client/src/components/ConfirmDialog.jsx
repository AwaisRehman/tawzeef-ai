import { useEffect, useRef } from "react";

/**
 * Tawzeef ConfirmDialog — styled destructive-confirmation modal (FR-17).
 *
 * Satisfies the SRS acceptance criteria:
 *  - destructive-styled confirm action + safe cancel action
 *  - dismissing the overlay (click outside or Escape) cancels
 *  - fully bilingual / RTL-safe (uses logical CSS + i18n strings)
 *  - respects prefers-reduced-motion (handled in styles.css)
 *
 * Props:
 *  open      {boolean}   — whether the dialog is visible
 *  title     {string}    — dialog heading (e.g. t.clearTitle)
 *  message   {string}    — body text (e.g. t.clearConfirm)
 *  confirmLabel {string} — destructive button label (e.g. t.clearYes)
 *  cancelLabel  {string} — safe button label (e.g. t.clearNo)
 *  onConfirm {function}  — called when user confirms
 *  onCancel  {function}  — called on cancel / overlay click / Escape
 */
export default function ConfirmDialog({
  open,
  title,
  message,
  confirmLabel,
  cancelLabel,
  onConfirm,
  onCancel,
}) {
  const cancelRef = useRef(null);

  // Escape key closes; focus the safe action first so Enter never destroys data.
  useEffect(() => {
    if (!open) return;
    cancelRef.current?.focus();
    const onKey = (e) => {
      if (e.key === "Escape") onCancel();
    };
    document.addEventListener("keydown", onKey);
    // Lock background scroll while the dialog is open.
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.removeEventListener("keydown", onKey);
      document.body.style.overflow = prev;
    };
  }, [open, onCancel]);

  if (!open) return null;

  return (
    <div
      className="dlg-overlay"
      onClick={onCancel}
      role="presentation"
    >
      <div
        className="dlg"
        role="alertdialog"
        aria-modal="true"
        aria-labelledby="dlg-title"
        aria-describedby="dlg-msg"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="dlg-icon" aria-hidden="true">↺</div>
        <h3 id="dlg-title" className="dlg-title">{title}</h3>
        <p id="dlg-msg" className="dlg-msg">{message}</p>
        <div className="dlg-actions">
          <button
            ref={cancelRef}
            className="btn btn-ghost dlg-cancel"
            onClick={onCancel}
          >
            {cancelLabel}
          </button>
          <button className="btn dlg-danger" onClick={onConfirm}>
            {confirmLabel}
          </button>
        </div>
      </div>
    </div>
  );
}
