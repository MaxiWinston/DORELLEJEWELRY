"use client";

import { ReactNode, useCallback, useEffect, useId, useRef } from "react";

let cachedDisplayTransitionSupport: boolean | undefined;

function canTransitionDisplay(): boolean {
  if (cachedDisplayTransitionSupport !== undefined) return cachedDisplayTransitionSupport;
  if (
    typeof window === "undefined" ||
    !window.CSS?.supports?.("transition-behavior", "allow-discrete") ||
    !document.body
  ) {
    return false;
  }
  const probe = document.createElement("div");
  probe.style.cssText = "transition: display 1s allow-discrete !important; display: block;";
  document.body.appendChild(probe);
  getComputedStyle(probe).display;
  probe.style.display = "none";
  cachedDisplayTransitionSupport = getComputedStyle(probe).display === "block";
  probe.remove();
  return cachedDisplayTransitionSupport;
}

export async function closeAnimatedDialog(el: HTMLDialogElement | null) {
  if (!el || !el.open) return;
  const supportsTopLayerExit =
    Boolean(window.CSS?.supports?.("overlay", "auto")) && canTransitionDisplay();
  if (!supportsTopLayerExit) {
    el.setAttribute("data-closing", "");
    const animations = el.getAnimations({ subtree: true });
    if (animations.length > 0) {
      await Promise.race([
        Promise.allSettled(animations.map((a) => a.finished)),
        new Promise((r) => setTimeout(r, 500)),
      ]);
    }
    el.removeAttribute("data-closing");
  }
  if (el.open) el.close();
}

interface ModalDialogProps {
  open: boolean;
  onClose: () => void;
  title: string;
  children: ReactNode;
  maxWidthClass?: string;
}

export function ModalDialog({
  open,
  onClose,
  title,
  children,
  maxWidthClass = "max-w-2xl",
}: ModalDialogProps) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const titleId = useId();

  const requestClose = useCallback(() => {
    void closeAnimatedDialog(dialogRef.current);
  }, []);

  useEffect(() => {
    const el = dialogRef.current;
    if (!el) return;
    if (open && !el.open) {
      el.removeAttribute("data-closing");
      el.showModal();
    } else if (!open && el.open) {
      void closeAnimatedDialog(el);
    }
  }, [open]);

  useEffect(() => {
    const el = dialogRef.current;
    if (!el) return;
    const handleClose = () => onClose();
    const handleCancel = (e: Event) => {
      if (e.cancelable) {
        e.preventDefault();
        requestClose();
      }
    };
    el.addEventListener("close", handleClose);
    el.addEventListener("cancel", handleCancel);

    let cleanupOutside: (() => void) | undefined;
    if (!("closedBy" in HTMLDialogElement.prototype)) {
      let pressedOutside = false;
      const isOutside = (e: PointerEvent) => {
        const r = el.getBoundingClientRect();
        return (
          e.clientX < r.left ||
          e.clientX > r.right ||
          e.clientY < r.top ||
          e.clientY > r.bottom
        );
      };
      const onDown = (e: PointerEvent) => {
        pressedOutside = isOutside(e);
      };
      const onUp = (e: PointerEvent) => {
        if (pressedOutside && isOutside(e)) requestClose();
        pressedOutside = false;
      };
      el.addEventListener("pointerdown", onDown);
      el.addEventListener("pointerup", onUp);
      cleanupOutside = () => {
        el.removeEventListener("pointerdown", onDown);
        el.removeEventListener("pointerup", onUp);
      };
    }

    return () => {
      el.removeEventListener("close", handleClose);
      el.removeEventListener("cancel", handleCancel);
      cleanupOutside?.();
    };
  }, [onClose, requestClose]);

  return (
    <dialog
      ref={dialogRef}
      aria-labelledby={titleId}
      {...({ closedby: "any" } as Record<string, string>)}
      className={`dorelle-modal m-auto w-[calc(100%-2rem)] ${maxWidthClass} rounded-2xl border border-neutral-200 bg-white p-0 text-black shadow-2xl open:block`}
    >
      <div className="flex items-center justify-between border-b border-neutral-200 px-6 py-4">
        <h1 id={titleId} className="font-serif text-xl tracking-wide text-black">
          {title}
        </h1>
        <button
          type="button"
          onClick={requestClose}
          aria-label="Close dialog"
          className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-neutral-200 text-black transition-colors hover:bg-neutral-100 focus-visible:outline focus-visible:outline-2 focus-visible:outline-black"
        >
          ✕
        </button>
      </div>
      <div className="max-h-[80dvh] overflow-y-auto p-6">{children}</div>
    </dialog>
  );
}
