"use client";

import { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";

const tones = {
  success: {
    panel: "border-[#3ddc97]/30 bg-[#143028]",
    badge: "bg-[#3ddc97] text-[#0e0c16]",
  },
  error: {
    panel: "border-[#ff4b7a]/35 bg-[#2a1520]",
    badge: "bg-[#ff4b7a] text-white",
  },
};

function CheckIcon() {
  return (
    <svg viewBox="0 0 20 20" className="h-4 w-4" aria-hidden="true">
      <path
        d="M4.5 10.5 8 14l7.5-8"
        fill="none"
        stroke="currentColor"
        strokeWidth="2.2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

function AlertIcon() {
  return (
    <svg viewBox="0 0 20 20" className="h-4 w-4" aria-hidden="true">
      <path
        d="M10 6.5v4.2"
        fill="none"
        stroke="currentColor"
        strokeWidth="2.2"
        strokeLinecap="round"
      />
      <circle cx="10" cy="13.8" r="1" fill="currentColor" />
    </svg>
  );
}

export default function Message({ tone = "success", title, children, onClose }) {
  const style = tones[tone] ?? tones.success;
  const onCloseRef = useRef(onClose);
  const [mounted, setMounted] = useState(false);
  onCloseRef.current = onClose;

  useEffect(() => {
    setMounted(true);
  }, []);

  useEffect(() => {
    const timer = setTimeout(() => onCloseRef.current?.(), 4200);
    return () => clearTimeout(timer);
  }, [tone, title]);

  if (!mounted) return null;

  return createPortal(
    <div className="pointer-events-none fixed inset-x-0 bottom-6 z-[80] flex justify-center px-4">
      <div
        role={tone === "error" ? "alert" : "status"}
        className={`pointer-events-auto flex w-full max-w-sm items-start gap-3 rounded-2xl border px-4 py-3.5 shadow-[0_18px_50px_rgba(0,0,0,0.45)] animate-[message-in_280ms_ease-out] ${style.panel}`}
      >
        <span
          className={`mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-full ${style.badge}`}
        >
          {tone === "error" ? <AlertIcon /> : <CheckIcon />}
        </span>
        <div className="min-w-0 flex-1 pt-0.5">
          <p className="text-sm font-semibold text-white">{title}</p>
          {children ? <p className="mt-1 text-sm leading-5 text-[#d2cedc]">{children}</p> : null}
        </div>
        {onClose ? (
          <button
            type="button"
            onClick={onClose}
            aria-label="Dismiss"
            className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full text-[#d2cedc] transition hover:bg-white/10 hover:text-white"
          >
            ×
          </button>
        ) : null}
      </div>
    </div>,
    document.body,
  );
}
