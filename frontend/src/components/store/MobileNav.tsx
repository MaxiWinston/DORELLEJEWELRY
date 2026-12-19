"use client";

import Link from "next/link";
import { useCallback, useEffect, useRef } from "react";
import { closeAnimatedDialog } from "../ui/ModalDialog";

interface NavLinkItem {
  href: string;
  label: string;
}

interface MobileNavProps {
  open: boolean;
  onClose: () => void;
  pathname: string;
  links: NavLinkItem[];
  isAuthenticated: boolean;
  isAdmin: boolean;
}

export function MobileNav({
  open,
  onClose,
  pathname,
  links,
  isAuthenticated,
  isAdmin,
}: MobileNavProps) {
  const dialogRef = useRef<HTMLDialogElement>(null);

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
    return () => {
      el.removeEventListener("close", handleClose);
      el.removeEventListener("cancel", handleCancel);
    };
  }, [onClose, requestClose]);

  return (
    <dialog
      ref={dialogRef}
      aria-label="Mobile navigation"
      onClick={(e) => {
        if (e.target === dialogRef.current) requestClose();
      }}
      className="dorelle-drawer fixed inset-0 m-0 h-dvh max-h-none w-80 max-w-[85dvw] border-r border-clay/30 bg-white p-0 text-espresso shadow-2xl open:block"
    >
      <div className="flex h-full flex-col justify-between p-6">
        <div>
          <div className="flex items-center justify-between border-b border-linen pb-4">
            <img
              src="/logo-dark.png"
              alt="DORÉLLE"
              className="h-5 w-auto"
            />
            <button
              type="button"
              autoFocus
              aria-label="Close navigation menu"
              onClick={requestClose}
              className="inline-flex h-10 w-10 items-center justify-center border border-linen text-espresso transition-colors hover:bg-linen focus-visible:outline focus-visible:outline-2 focus-visible:outline-espresso"
            >
              ✕
            </button>
          </div>
          <nav aria-label="Mobile" className="mt-6">
            <ul className="space-y-1">
              {links.map((item) => {
                const active =
                  item.href === "/"
                    ? pathname === "/"
                    : pathname.startsWith(item.href);
                return (
                  <li key={item.href}>
                    <Link
                      href={item.href}
                      onClick={requestClose}
                      aria-current={active ? "page" : undefined}
                      className={`block border-l-2 px-3 py-3 text-sm uppercase tracking-[0.16em] transition-colors ${
                        active
                          ? "border-espresso bg-linen/70 font-medium text-espresso"
                          : "border-transparent text-walnut hover:border-clay hover:bg-linen/40"
                      }`}
                    >
                      {item.label}
                    </Link>
                  </li>
                );
              })}
            </ul>
          </nav>
        </div>

        <div className="space-y-2 border-t border-linen pt-4 text-xs uppercase tracking-[0.16em]">
          <Link
            href={isAuthenticated ? "/account/orders" : "/login"}
            onClick={requestClose}
            className="block py-2 text-espresso hover:text-walnut"
          >
            {isAuthenticated ? "My Account" : "Sign In / Register"}
          </Link>
          <Link
            href="/cart"
            onClick={requestClose}
            className="block py-2 text-espresso hover:text-walnut"
          >
            Shopping Bag
          </Link>
          {isAdmin && (
            <Link
              href="/admin"
              onClick={requestClose}
              className="block py-2 text-walnut underline underline-offset-4"
            >
              Atelier Admin
            </Link>
          )}
        </div>
      </div>
    </dialog>
  );
}
