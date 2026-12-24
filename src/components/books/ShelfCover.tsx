"use client";

import { useEffect, useRef, type PointerEvent } from "react";
import Link from "next/link";
import { ArrowUpRight, Layers3 } from "lucide-react";
import type { ScienceBook } from "@/lib/books/catalog";
import { BookCover } from "./BookCover";

export default function ShelfCover({ book, href }: { book: ScienceBook; href: string }) {
  const link = useRef<HTMLAnchorElement>(null);
  const frame = useRef(0);
  const bounds = useRef<DOMRect | null>(null);
  const pointer = useRef({ x: 0, y: 0 });

  useEffect(() => () => cancelAnimationFrame(frame.current), []);

  const reset = () => {
    cancelAnimationFrame(frame.current);
    frame.current = 0;
    bounds.current = null;
    link.current?.removeAttribute("data-tilting");
    link.current?.style.removeProperty("--pointer-x");
    link.current?.style.removeProperty("--pointer-y");
  };
  const enter = (event: PointerEvent<HTMLAnchorElement>) => {
    if (event.pointerType !== "mouse" || !window.matchMedia("(hover: hover) and (pointer: fine) and (prefers-reduced-motion: no-preference)").matches) return;
    bounds.current = event.currentTarget.getBoundingClientRect();
    event.currentTarget.dataset.tilting = "true";
  };
  const move = (event: PointerEvent<HTMLAnchorElement>) => {
    if (!bounds.current) return;
    const box = bounds.current;
    pointer.current = {
      x: Math.max(-1, Math.min(1, ((event.clientX - box.left) / box.width - .5) * 2)),
      y: Math.max(-1, Math.min(1, ((event.clientY - box.top) / box.height - .5) * 2)),
    };
    if (frame.current) return;
    frame.current = requestAnimationFrame(() => {
      frame.current = 0;
      link.current?.style.setProperty("--pointer-x", String(pointer.current.x));
      link.current?.style.setProperty("--pointer-y", String(pointer.current.y));
    });
  };

  return (
    <Link ref={link} className="shelf-cover-link" href={href}
      aria-label={`Mở sách ${book.title} SimLab`}
      onPointerEnter={enter} onPointerMove={move} onPointerLeave={reset} onPointerCancel={reset} onBlur={reset}>
      <span className="shelf-cover-edition">TẬP {book.edition}</span>
      <span className="shelf-cover-format"><Layers3 size={14} /> Sách 3D</span>
      <span className="shelf-cover-orbit" aria-hidden="true" />
      <span className="shelf-cover-shadow" aria-hidden="true" />
      <div className="shelf-book-float"><BookCover book={book} /></div>
      <span className="shelf-open-hint">Lật mở thế giới khoa học <ArrowUpRight size={19} /></span>
    </Link>
  );
}
