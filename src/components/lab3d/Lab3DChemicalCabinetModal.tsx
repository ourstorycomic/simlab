"use client";
import React, {
  useEffect,
  useMemo,
  useRef,
  useState,
  type MutableRefObject,
} from "react";
import { labChemicals, type Chemical } from "@/lib/chemicals";
import type { HandState } from "@/lib/handTracking";
import { labSign, labCommandSign, SignLatch } from "@/lib/labGestures";
import { getReaction } from "@/lib/reactions";
import { normalizeChemicalFormula } from "@/components/ChemicalSelector";
import { playLabSound } from "./ChemistryRealisticModels";
import "./ChemicalRegister.css";
import { listNavigationIndex } from "@/lib/desktopLabControls";
import { HandDwell, HAND_DWELL_MS } from "@/lib/handDwell";
import { CabinetHandScroll, cabinetScrollTarget } from "@/lib/cabinetHandScroll";
import { SymbolDrawing } from "./HandGestureGuide";

export type ChemCabinetCategory =
  | "all"
  | "acid"
  | "base"
  | "salt"
  | "metal"
  | "indicator"
  | "organic"
  | "gas"
  | "other";
const categories: { id: ChemCabinetCategory; name: string }[] = [
  { id: "all", name: "Tất cả" },
  { id: "acid", name: "Axit" },
  { id: "base", name: "Bazơ" },
  { id: "salt", name: "Muối" },
  { id: "metal", name: "Kim loại" },
  { id: "indicator", name: "Chỉ thị" },
  { id: "organic", name: "Hữu cơ" },
  { id: "gas", name: "Khí" },
  { id: "other", name: "Nước & chất khác" },
];
const stateNames = {
  solid: "Chất rắn",
  liquid: "Chất lỏng",
  aqueous: "Dung dịch",
  gas: "Chất khí",
};
const searchable = (value: string) =>
  value
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/đ/g, "d")
    .replace(/[₀-₉]/g, (char) => String("₀₁₂₃₄₅₆₇₈₉".indexOf(char)))
    .toLowerCase();
interface Props {
  isOpen: boolean;
  onClose: () => void;
  onSelectChemical: (chemical: Chemical) => void;
  activeChemicalId?: string | null;
  handStateRef?: MutableRefObject<HandState>;
  refChemical?: Chemical | null;
}
export default function Lab3DChemicalCabinetModal({
  isOpen,
  onClose,
  onSelectChemical,
  activeChemicalId,
  handStateRef,
  refChemical,
}: Props) {
  const [category, setCategory] = useState<ChemCabinetCategory>("all"),
    [query, setQuery] = useState("");
  const [hints, setHints] = useState(true),
    [pointed, setPointed] = useState(""),
    [progress, setProgress] = useState(0),
    [status, setStatus] = useState("Cuộn chuột để xem · ↑/↓ hoặc PageUp/PageDown · Enter để chọn");
  const dialog = useRef<HTMLElement>(null),
    list = useRef<HTMLDivElement>(null),
    cursor = useRef<HTMLDivElement>(null),
    callbacks = useRef({ onClose, onSelectChemical });
  callbacks.current = { onClose, onSelectChemical };
  const filtered = useMemo(
    () =>
      labChemicals.filter(
        (chemical) =>
          (category === "all" || chemical.category === category) &&
          searchable(chemical.name + " " + chemical.formula).includes(
            searchable(query),
          ),
      ),
    [category, query],
  );
  useEffect(() => { if (list.current) list.current.scrollTop = 0; }, [category, query]);
  useEffect(() => {
    if (!isOpen) return;
    const previous = document.activeElement as HTMLElement | null;
    const overflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    document.body.dataset.chemicalCatalog = "open";
    dialog.current?.querySelector("input")?.focus();
    const key = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        event.preventDefault();
        event.stopImmediatePropagation();
        callbacks.current.onClose();
      }
      if (event.key === "Tab") {
        const nodes = Array.from(
          dialog.current?.querySelectorAll<HTMLElement>(
            "button:not(:disabled),input:not(:disabled),a[href]",
          ) || [],
        ).filter((node) => node.getClientRects().length);
        if (!nodes.length) return;
        const first = nodes[0],
          last = nodes[nodes.length - 1];
        if (event.shiftKey && document.activeElement === first) {
          event.preventDefault();
          last.focus();
        } else if (!event.shiftKey && document.activeElement === last) {
          event.preventDefault();
          first.focus();
        }
      }
    };
    window.addEventListener("keydown", key);
    return () => {
      window.removeEventListener("keydown", key);
      document.body.style.overflow = overflow;
      delete document.body.dataset.chemicalCatalog;
      previous?.focus();
    };
  }, [isOpen]);
  useEffect(() => {
    if (!isOpen || !handStateRef) return;
    let frame = 0,
      lastFrame = performance.now(),
      lastRead = 0;
    let mustReleasePinky = true;
    const dwell = new HandDwell<HTMLElement>();
    const closeLatch = new SignLatch();
    const scroll = new CabinetHandScroll();
    const update = () => {
      const now = performance.now(),
        dt = Math.min(0.05, (now - lastFrame) / 1000);
      lastFrame = now;
      const state = handStateRef.current,
        sign = labCommandSign(state);
      if (sign !== "pinky" && state.detected) mustReleasePinky = false;
      if (
        !mustReleasePinky &&
        closeLatch.update(sign, now, state.detected) === "pinky"
      ) {
        callbacks.current.onClose();
        return;
      }
      const scrolling=scroll.update(state,now,dt);
      const pointer = scrolling.active ? undefined : [state.rightHand, state.leftHand, state].find(
        (hand) => hand?.detected && labSign(hand) === "point",
      );
      const tip = pointer?.landmarks[8];
      let fraction = 0,
        pointedId = "",
        message = state.detected ? "Ngón út: đóng tủ · Ngón trỏ: chọn · Hai ngón V: cuộn" : "Cuộn chuột để xem · ↑/↓ hoặc PageUp/PageDown · Enter để chọn";
      if (tip) {
        const x = (1 - tip.x) * innerWidth,
          y = tip.y * innerHeight;
        if (cursor.current) {
          cursor.current.style.display = "block";
          cursor.current.style.transform = `translate(${x - 9}px,${y - 9}px)`;
        }
        const element =
          document
            .elementFromPoint(x, y)
            ?.closest<HTMLElement>("[data-hand-target]") || null;
        const next =
          element && dialog.current?.contains(element) ? element : null;
        const selection = dwell.update(next,now);
        if (next) {
          pointedId = next.dataset.handTarget || "";
          fraction = selection.progress;
          message =
            fraction < 1
              ? `Đang trỏ: ${next.getAttribute("aria-label") || next.innerText.trim()} · Giữ thêm ${((1-fraction)*HAND_DWELL_MS/1000).toFixed(1)} giây`
              : "Đã chọn · đưa ngón trỏ sang mục khác";
          if (selection.confirmed) next.click();
        }
      } else {
        if (cursor.current) cursor.current.style.display = "none";
        dwell.reset();
        if (scrolling.active && list.current) {
          const el=list.current;
          const target=cabinetScrollTarget(el.scrollTop,el.scrollHeight,el.clientHeight,scrolling.delta);
          el.scrollTop=target.top;
          message=!target.hasOverflow ? "Đã hiện đủ kết quả · không cần cuộn"
            : scrolling.delta<0 && target.atStart ? "Đã ở đầu danh sách · đưa tay xuống để cuộn xuống"
            : scrolling.delta>0 && target.atEnd ? "Đã ở cuối danh sách · đưa tay lên để cuộn lên"
            : scrolling.delta<0 ? "↑ Đang cuộn lên · hạ hai ngón để dừng"
            : scrolling.delta>0 ? "↓ Đang cuộn xuống · hạ hai ngón để dừng"
            : "Hai ngón V: đưa tay lên để cuộn lên, xuống để cuộn xuống · hạ hai ngón để dừng";
        }
      }
      if (now - lastRead > 70) {
        setPointed(pointedId);
        setProgress(fraction);
        setStatus(message);
        lastRead = now;
      }
      frame = requestAnimationFrame(update);
    };
    frame = requestAnimationFrame(update);
    return () => cancelAnimationFrame(frame);
  }, [isOpen, handStateRef]);
  if (!isOpen) return null;
  return (
    <div
      className="cabinet-register-overlay"
      onClick={(event) => {
        if (event.target === event.currentTarget) callbacks.current.onClose();
      }}
    >
      <section
        ref={dialog}
        className="cabinet-register-dialog"
        role="dialog"
        aria-modal="true"
        aria-labelledby="cabinet-register-title"
      >
        <header>
          <div>
            <span>DỤNG CỤ & VẬT LIỆU</span>
            <h2 id="cabinet-register-title">Tủ hóa chất</h2>
            <p>
              Chọn chất để đặt lên bàn. Dùng chuột và bàn phím để di chuyển,
              nâng hoặc nghiêng bình; có thể kết nối thêm điện thoại.
            </p>
          </div>
          <button
            data-hand-target="close-register"
            onClick={() => callbacks.current.onClose()}
            aria-label="Đóng tủ hóa chất"
          >
            ×
          </button>
        </header>
        <div className="cabinet-register-tools">
          <label>
            Tìm hóa chất
            <input
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              onKeyDown={(event) => {
                if (event.key === "ArrowDown") {
                  event.preventDefault();
                  list.current?.querySelector<HTMLButtonElement>("[data-cabinet-chemical]")?.focus();
                }
              }}
              placeholder="Tên hoặc công thức, ví dụ CuSO4"
            />
          </label>
          {refChemical && (
            <label className="cabinet-register-hints">
              <input
                type="checkbox"
                checked={hints}
                onChange={(event) => setHints(event.target.checked)}
              />
              Gợi ý theo {normalizeChemicalFormula(refChemical.formula)} trong
              cốc
            </label>
          )}
        </div>
        <nav aria-label="Nhóm hóa chất">
          {categories.map((item) => (
            <button
              key={item.id}
              data-hand-target={`category-${item.id}`}
              aria-pressed={category === item.id}
              onClick={() => {
                setCategory(item.id);
                if (list.current) list.current.scrollTop = 0;
              }}
            >
              {item.name}
              <small>
                {item.id === "all"
                  ? labChemicals.length
                  : labChemicals.filter(
                      (chemical) => chemical.category === item.id,
                    ).length}
              </small>
            </button>
          ))}
        </nav>
        <div className="cabinet-scroll-signs" aria-label="Ký hiệu cuộn danh sách">
          <span><SymbolDrawing sign="victory"/><span><strong>↑ Cuộn lên</strong>Giơ hai ngón, đưa tay lên</span></span>
          <span><SymbolDrawing sign="victory"/><span><strong>↓ Cuộn xuống</strong>Giơ hai ngón, đưa tay xuống</span></span>
          <small>Hạ hai ngón để dừng; giơ lại để lấy vị trí tay mới.</small>
        </div>
        <div className="cabinet-register-status" role="status">
          <div><span>{status}</span>{pointed && <div className="cabinet-confirm-progress" role="progressbar" aria-label="Giữ ngón trỏ để xác nhận lựa chọn" aria-valuemin={0} aria-valuemax={100} aria-valuenow={Math.round(progress*100)}><span style={{width:`${progress*100}%`}}/></div>}</div>
          <span>{filtered.length} chất</span>
        </div>
        <div className="cabinet-register-list" ref={list} tabIndex={0} role="region" aria-label="Danh sách hóa chất" onKeyDown={(event) => {
          const rows = Array.from(list.current?.querySelectorAll<HTMLButtonElement>("[data-cabinet-chemical]") || []);
          const index = rows.indexOf(document.activeElement as HTMLButtonElement);
          const page = Math.max(1, Math.floor((list.current?.clientHeight || 280) / (rows[0]?.offsetHeight || 70)) - 1);
          const next = listNavigationIndex(event.key, index, rows.length, page);
          if (next === null) return;
          event.preventDefault(); event.stopPropagation();
          rows[next]?.focus({preventScroll:true});
          rows[next]?.scrollIntoView({block:"nearest"});
        }}>
          {filtered.length === 0 ? (
            <div className="cabinet-register-empty">
              Không tìm thấy hóa chất.{" "}
              <button
                data-hand-target="clear-filter"
                onClick={() => {
                  setQuery("");
                  setCategory("all");
                }}
              >
                Xóa bộ lọc
              </button>
            </div>
          ) : (
            <div className="cabinet-register">
              {filtered.map((chemical) => {
                const id = `chemical-${chemical.id}`,
                  active = activeChemicalId === chemical.id,
                  canCompare = Boolean(
                    refChemical && hints && getReaction(refChemical, chemical),
                  );
                return (
                  <button
                    type="button"
                    key={chemical.id}
                    data-hand-target={id}
                    data-cabinet-chemical={chemical.id}
                    aria-label={`Chọn ${chemical.name}`}
                    aria-pressed={active}
                    onClick={() => {
                      playLabSound("pick");
                      callbacks.current.onSelectChemical(chemical);
                      callbacks.current.onClose();
                    }}
                    className={`cabinet-register-row ${active ? "is-selected" : ""} ${pointed === id ? "is-pointed" : ""}`}
                  >
                    <span
                      className="cabinet-register-swatch"
                      style={{
                        background:
                          chemical.solidColor ||
                          chemical.liquidColor ||
                          chemical.color,
                      }}
                    />
                    <strong>
                      {normalizeChemicalFormula(chemical.formula)}
                    </strong>
                    <span className="cabinet-register-name">
                      {chemical.name}
                      <small>
                        {stateNames[chemical.state]}
                        {canCompare ? " · Có dữ liệu về cặp chất" : ""}
                      </small>
                    </span>
                    <span className="cabinet-register-select">
                      {pointed === id ? `Giữ ${((1-progress)*HAND_DWELL_MS/1000).toFixed(1)}s` : active ? "Đang dùng" : "Chọn chất"} →
                    </span>
                    <span className="cabinet-register-bottom">
                      <span
                        style={{
                          width: pointed === id ? `${progress * 100}%` : "0%",
                        }}
                      />
                    </span>
                  </button>
                );
              })}
            </div>
          )}
        </div>
        <footer>
          <span>
            Chuột: cuộn và nhấp chọn · Tab / Enter: chọn · Esc: đóng tủ.
          </span>
          <div>
            <button
              data-hand-target="scroll-up"
              onClick={() =>
                list.current?.scrollBy({ top: -240, behavior: "smooth" })
              }
            >
              ↑ Lên
            </button>
            <button
              data-hand-target="scroll-down"
              onClick={() =>
                list.current?.scrollBy({ top: 240, behavior: "smooth" })
              }
            >
              ↓ Xuống
            </button>
          </div>
        </footer>
      </section>
      <div
        ref={cursor}
        className="cabinet-register-cursor"
        aria-hidden="true"
      />
    </div>
  );
}
