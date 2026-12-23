"use client";
import { useEffect, useRef, useState } from "react";
import { Maximize2, Minimize2 } from "lucide-react";

type FullscreenDocument = Document & {
  webkitFullscreenElement?: Element;
  webkitExitFullscreen?: () => void;
};
type FullscreenElement = HTMLElement & {
  webkitRequestFullscreen?: () => void;
};

/** Fullscreen the whole document so dialogs and the book iframe stay usable. */
export default function BookFullscreenButton({
  onChange,
}: {
  onChange: (active: boolean) => void;
}) {
  const [active, setActive] = useState(false);
  const [fallback, setFallback] = useState(false);
  const owned = useRef(false);
  const change = useRef(onChange);
  change.current = onChange;
  useEffect(() => {
    const doc = document as FullscreenDocument;
    const sync = () => {
      if (!owned.current) return;
      const value = !!(doc.fullscreenElement || doc.webkitFullscreenElement);
      setActive(value);
      setFallback(false);
      change.current(value);
      if (!value) owned.current = false;
    };
    document.addEventListener("fullscreenchange", sync);
    document.addEventListener("webkitfullscreenchange", sync);
    return () => {
      document.removeEventListener("fullscreenchange", sync);
      document.removeEventListener("webkitfullscreenchange", sync);
      if (owned.current) {
        if (doc.fullscreenElement) void doc.exitFullscreen().catch(() => {});
        else if (doc.webkitFullscreenElement) doc.webkitExitFullscreen?.();
      }
    };
  }, []);
  useEffect(() => {
    if (!fallback) return;
    const escape = (event: KeyboardEvent) => {
      if (event.key !== "Escape") return;
      setActive(false);
      setFallback(false);
      change.current(false);
    };
    window.addEventListener("keydown", escape);
    return () => window.removeEventListener("keydown", escape);
  }, [fallback]);
  const toggle = async () => {
    const doc = document as FullscreenDocument;
    if (active) {
      if (doc.fullscreenElement) await doc.exitFullscreen();
      else if (doc.webkitFullscreenElement) doc.webkitExitFullscreen?.();
      else {
        setActive(false);
        setFallback(false);
        change.current(false);
      }
      return;
    }
    const element = document.documentElement as FullscreenElement;
    try {
      owned.current = true;
      if (element.requestFullscreen) await element.requestFullscreen();
      else if (element.webkitRequestFullscreen)
        element.webkitRequestFullscreen();
      else throw new Error("Fullscreen unavailable");
    } catch {
      // iPhone browsers without element fullscreen still get a full viewport
      // reader, with an explicit exit button and no forced orientation lock.
      owned.current = false;
      setActive(true);
      setFallback(true);
      change.current(true);
    }
  };
  const label = active ? "Thoát toàn màn hình" : "Toàn màn hình";
  return (
    <button
      type="button"
      className="book-fullscreen-button"
      onClick={() => void toggle()}
      aria-label={label}
      aria-pressed={active}
      title={
        fallback
          ? "Đang mở rộng vùng đọc; trình duyệt này không hỗ trợ ẩn thanh địa chỉ"
          : label
      }
    >
      {active ? <Minimize2 size={17} /> : <Maximize2 size={17} />}
      <span>{label}</span>
    </button>
  );
}
