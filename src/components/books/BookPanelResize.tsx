"use client";
import React from "react";
import { GripVertical } from "lucide-react";
import { installPanelResize } from "@/lib/books/readerLayout";
export default function BookPanelResize({
  container,
  width,
  onChange,
  onResize,
}: {
  container: React.RefObject<HTMLDivElement>;
  width: number;
  onChange: (value: number) => void;
  onResize: (value: boolean) => void;
}) {
  const element = React.useRef<HTMLDivElement>(null),
    current = React.useRef({ width, onChange, onResize });
  current.current = { width, onChange, onResize };
  React.useEffect(() => {
    if (!element.current || !container.current) return;
    return installPanelResize(
      element.current,
      container.current,
      () => current.current.width,
      (value) => current.current.onChange(value),
      (active) => current.current.onResize(active),
    );
  }, [container]);
  return (
    <div
      ref={element}
      className="book-panel-resize"
      role="separator"
      tabIndex={0}
      aria-label="Kéo để đổi chiều rộng bảng đọc"
      aria-orientation="vertical"
      aria-valuemin={300}
      aria-valuemax={700}
      aria-valuenow={Math.round(width)}
      title="Kéo để đổi chiều rộng · Phím ← → · Nhấp đúp để đặt lại"
    >
      <GripVertical size={14} />
    </div>
  );
}
