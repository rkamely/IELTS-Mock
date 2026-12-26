"use client";
import { useEffect, useRef } from "react";
import { X } from "lucide-react";
import { Button } from "./Button";

export function Modal({
  title,
  onClose,
  closeOnBackdrop = true,
  showClose = false,
  closeLabel = "Close",
  wide = false,
  className = "",
  children,
}) {
  const dialog = useRef(null);
  const closeRef = useRef(onClose);
  closeRef.current = onClose;
  useEffect(() => {
    const previous = document.activeElement;
    dialog.current?.focus();
    const onKey = (e) => {
      if (e.key === "Escape" && closeRef.current) closeRef.current();
      if (e.key !== "Tab") return;
      const focusable = Array.from(
        dialog.current?.querySelectorAll(
          'button:not(:disabled), input:not(:disabled), select:not(:disabled), textarea:not(:disabled), a[href], [tabindex="0"]',
        ) || [],
      );
      if (!focusable.length) {
        e.preventDefault();
        return;
      }
      if (
        e.shiftKey &&
        (document.activeElement === focusable[0] ||
          document.activeElement === dialog.current)
      ) {
        e.preventDefault();
        focusable.at(-1).focus();
      } else if (!e.shiftKey && document.activeElement === focusable.at(-1)) {
        e.preventDefault();
        focusable[0].focus();
      }
    };
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("keydown", onKey);
      if (previous?.isConnected) previous.focus();
    };
  }, []);
  return (
    <div
      className="modal-backdrop fixed inset-0 z-50 grid place-items-center overflow-y-auto bg-ink/60 p-4 backdrop-blur-sm"
      onClick={closeOnBackdrop ? onClose : undefined}
    >
      <section
        ref={dialog}
        role="dialog"
        aria-modal="true"
        aria-label={title}
        tabIndex={-1}
        className={`modal relative w-full ${wide ? "max-w-[920px]" : "max-w-[550px]"} rounded-[21px] bg-white p-[21px] shadow-2xl outline-none sm:p-[30px] ${className}`}
        onClick={(e) => e.stopPropagation()}
      >
        {showClose && (
          <Button
            variant="ghost"
            size="icon"
            className="absolute right-4 top-4"
            onClick={onClose}
            aria-label={closeLabel}
          >
            <X size={21} />
          </Button>
        )}
        {children}
      </section>
    </div>
  );
}
