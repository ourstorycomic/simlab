import React, { useId } from "react";
import type { ScienceBook } from "@/lib/books/catalog";

/** Vector artwork stays sharp at every shelf size, including the small book spine. */
export function BookCover({ book }: { book: ScienceBook }) {
  const id = useId().replaceAll(":", "");
  const physics = book.id === "physics";
  const chemistry = book.id === "chemistry";
  const ink = chemistry ? "#803a28" : "#f5efda";
  const muted = chemistry ? "#99644c" : "#bbcfc9";
  const foil = chemistry ? "#b6593f" : "#e4c781";
  return (
    <div className={`science-book-cover cover-${book.id}`} aria-hidden="true">
      <div className="book-cover-back" />
      <div className="book-cover-pages" />
      <div className="book-cover-spine">
        <span>simlab.</span><strong>{book.title}</strong><small>{book.edition}</small>
      </div>
      <div className="book-cover-face">
        <svg className="book-cover-design" viewBox="0 0 240 328" fill="none">
          <defs>
            <linearGradient id={`${id}-paper`} x1="0" y1="0" x2="240" y2="328" gradientUnits="userSpaceOnUse">
              <stop stopColor={physics ? "#284d65" : chemistry ? "#fff5df" : "#23584a"} />
              <stop offset="1" stopColor={physics ? "#142f45" : chemistry ? "#efdfc2" : "#103a32"} />
            </linearGradient>
            <radialGradient id={`${id}-gold`} cx=".3" cy=".25" r=".8">
              <stop stopColor="#fff2bd" /><stop offset=".6" stopColor="#dfb854" /><stop offset="1" stopColor="#a67c2c" />
            </radialGradient>
            <radialGradient id={`${id}-oxygen`} cx=".3" cy=".25" r=".8">
              <stop stopColor="#ffbaa0" /><stop offset=".6" stopColor="#df6850" /><stop offset="1" stopColor="#a83728" />
            </radialGradient>
            <radialGradient id={`${id}-water`} cx=".35" cy=".2" r=".85">
              <stop stopColor="#c8f1d3" /><stop offset="1" stopColor="#4f9e8a" />
            </radialGradient>
            <radialGradient id={`${id}-nucleus`} cx=".3" cy=".3" r=".8">
              <stop stopColor="#d6b4e4" /><stop offset="1" stopColor="#76528c" />
            </radialGradient>
            <pattern id={`${id}-grid`} width="16" height="16" patternUnits="userSpaceOnUse">
              <path d="M16 0H0V16" stroke={foil} strokeOpacity=".09" strokeWidth=".5" />
            </pattern>
          </defs>
          <rect width="240" height="328" rx="3" fill={`url(#${id}-paper)`} />
          <rect x="14" y="13" width="212" height="301" rx="1" stroke={foil} strokeOpacity=".4" strokeWidth=".6" />
          <path d="M21 48H219" stroke={foil} strokeOpacity=".5" strokeWidth=".6" />
          <text x="24" y="34" fill={ink} fontSize="16" fontWeight="750" letterSpacing="-.7">simlab.</text>
          <text x="217" y="33" textAnchor="end" fill={muted} fontSize="6.5" letterSpacing="1.3">SÁCH TƯƠNG TÁC</text>
          <text x="24" y="72" fill={foil} fontSize="7" letterSpacing="2.3">TẬP {book.edition} / KHOA HỌC</text>
          <text x="23" y="108" fill={ink} fontSize="33" fontWeight="700" letterSpacing="-1.4">{book.title}</text>
          <text x="24" y="126" fill={muted} fontSize="8.5">{book.subtitle}</text>
          <rect x="20" y="142" width="200" height="141" fill={`url(#${id}-grid)`} />

          {physics ? (
            <g>
              <circle cx="123" cy="209" r="59" stroke={foil} strokeOpacity=".3" strokeWidth=".6" />
              <circle cx="123" cy="209" r="44" stroke={foil} strokeOpacity=".16" strokeWidth=".6" />
              <path d="M60 155H157M74 155L74 227M74 155L115 213" stroke="#d2e2df" strokeWidth="1.4" />
              <path d="M74 179A24 24 0 0 0 88 175" stroke={foil} strokeWidth=".8" />
              <text x="81" y="188" fill={foil} fontSize="9" fontFamily="Georgia, serif" fontStyle="italic">θ</text>
              <path d="M74 227A72 72 0 0 0 115 213" stroke={foil} strokeOpacity=".5" strokeDasharray="2 3" />
              <circle className="cover-art-bob" cx="115" cy="213" r="11" fill={`url(#${id}-gold)`} />
              <g transform="rotate(-25 170 184)" stroke="#a6c8d5" strokeWidth=".9">
                <ellipse cx="170" cy="184" rx="26" ry="10" /><ellipse cx="170" cy="184" rx="10" ry="26" />
                <circle cx="170" cy="184" r="3.5" fill={foil} stroke="none" /><circle cx="196" cy="184" r="2.5" fill="#ecf3e8" stroke="none" />
              </g>
              <path d="M36 256H204" stroke="#9bb9c5" strokeOpacity=".35" strokeWidth=".6" />
              <path className="cover-art-wave" d="M37 256C51 221 65 221 79 256S107 291 121 256S149 221 163 256S191 291 205 256" stroke={foil} strokeWidth="1.9" />
              <text x="143" y="227" fill="#c6d9dc" fontSize="8" fontFamily="Georgia, serif">T = 2π√(ℓ/g)</text>
            </g>
          ) : chemistry ? (
            <g>
              <circle cx="120" cy="209" r="57" stroke={foil} strokeOpacity=".28" strokeWidth=".6" />
              <circle cx="120" cy="209" r="42" stroke={foil} strokeOpacity=".18" strokeDasharray="2 4" strokeWidth=".6" />
              <path d="M120 202L75 236M120 202L165 236" stroke="#ae9982" strokeWidth="8" strokeLinecap="round" />
              <path d="M119 199L74 233M122 199L167 233" stroke="#e6d9c2" strokeWidth="2.5" strokeLinecap="round" />
              <circle className="cover-art-oxygen" cx="120" cy="199" r="23" fill={`url(#${id}-oxygen)`} />
              <g fill="#fffdf4" stroke="#d5c4a9" strokeWidth="1">
                <circle cx="74" cy="236" r="14" /><circle cx="166" cy="236" r="14" />
              </g>
              <text x="120" y="203" textAnchor="middle" fill="#fff4e8" fontSize="10" fontWeight="600">O</text>
              <text x="74" y="240" textAnchor="middle" fill="#85634f" fontSize="10">H</text>
              <text x="166" y="240" textAnchor="middle" fill="#85634f" fontSize="10">H</text>
              <path d="M99 223Q120 243 141 223" stroke={foil} strokeWidth=".7" />
              <text x="120" y="254" textAnchor="middle" fill="#94634b" fontSize="7">104,5°</text>
              <path d="M36 178H60M180 259H204M48 166V190M192 247V271" stroke={foil} strokeOpacity=".35" strokeWidth=".6" />
              <text x="183" y="173" fill={foil} fontSize="9" fontFamily="Georgia, serif" fontStyle="italic">H₂O</text>
              <circle cx="51" cy="271" r="3" fill={foil} fillOpacity=".5" />
            </g>
          ) : (
            <g>
              <path d="M42 192L76 157L158 149L202 182L207 240L174 275L89 281L39 244Z" fill="#b7cf81" stroke="#e2d995" strokeWidth="2" />
              <path d="M48 195L81 165L155 157L194 186L199 237L170 267L92 272L48 240Z" fill={`url(#${id}-water)`} stroke="#7fa976" strokeWidth="2" />
              <path d="M61 194Q107 161 143 179Q159 204 136 230Q101 251 68 235Q53 216 61 194Z" fill="#b9e1c7" fillOpacity=".75" stroke="#c9eacb" strokeWidth="1.4" />
              <g fill="#7eaf69" stroke="#cee0a1" strokeWidth="1.3">
                <ellipse cx="76" cy="256" rx="13" ry="6" transform="rotate(22 76 256)" />
                <ellipse cx="172" cy="177" rx="12" ry="6" transform="rotate(25 172 177)" />
                <ellipse cx="187" cy="240" rx="12" ry="6" transform="rotate(-42 187 240)" />
              </g>
              <path d="M134 223C145 207 179 208 182 226C192 249 158 263 143 246C128 252 123 237 134 223Z" stroke="#d3b4d7" strokeWidth="3" />
              <circle cx="156" cy="229" r="20" fill={`url(#${id}-nucleus)`} stroke="#ceb3d8" strokeWidth="1.4" />
              <circle className="cover-art-nucleus" cx="155" cy="229" r="8" fill="#e0c1e3" />
              <g fill="#dcad76" stroke="#eed3a2" strokeWidth=".6">
                <ellipse cx="108" cy="257" rx="9" ry="5" transform="rotate(-25 108 257)" />
                <ellipse cx="154" cy="169" rx="8" ry="4.5" transform="rotate(10 154 169)" />
              </g>
              <path d="M174 209L211 195M64 244L27 256" stroke={foil} strokeOpacity=".65" strokeWidth=".7" />
              <circle cx="174" cy="209" r="2" fill={foil} /><circle cx="64" cy="244" r="2" fill={foil} />
              <text x="204" y="189" fill={foil} fontSize="6" textAnchor="end" letterSpacing="1">TẾ BÀO</text>
            </g>
          )}
          <path d="M24 291H216" stroke={foil} strokeOpacity=".4" strokeWidth=".6" />
          <text x="24" y="306" fill={muted} fontSize="6.5" letterSpacing="1">ĐỌC · CHẠM · KHÁM PHÁ</text>
          <text x="216" y="306" textAnchor="end" fill={muted} fontSize="6.5" letterSpacing="1">THPT</text>
          <rect x="1" y="1" width="9" height="326" fill="#000" fillOpacity=".11" />
          <path d="M11 2V326" stroke="#fff" strokeOpacity=".12" />
        </svg>
      </div>
    </div>
  );
}
