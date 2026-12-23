import React from "react";
import Image from "next/image";
import type { BookSceneKind, ScienceBook } from "@/lib/books/catalog";
import PhysicsLessonIllustration from "@/components/workspace/PhysicsLessonIllustration";
import type { Physics2DId } from "@/lib/physics2dCatalog";

export function BookFigure({
  scene,
  value = 0,
}: {
  scene: BookSceneKind;
  value?: number;
}) {
  const bio =
    scene === "plant" || scene === "photosynthesis"
      ? "/images/thumbnails/plant-cell.webp"
      : scene === "animal"
        ? "/images/thumbnails/animal-cell.webp"
        : scene === "heart" || scene === "lungs"
          ? `/images/organs/${scene}.webp`
          : null;
  if (bio)
    return (
      <div className="book-bio-figure">
        <Image
          src={bio}
          alt={
            scene === "heart"
              ? "Mô hình tim người"
              : scene === "lungs"
                ? "Mô hình phổi người"
                : "Mô hình tế bào cắt mở"
          }
          width={640}
          height={480}
          sizes="(max-width: 800px) 90vw, 600px"
        />
      </div>
    );
  if (
    ["pendulum", "spring", "circuit", "refraction", "waves", "gas"].includes(
      scene,
    )
  )
    return <PhysicsLessonIllustration id={scene as Physics2DId} />;
  return (
    <svg
      viewBox="0 0 480 340"
      role="img"
      aria-label={
        scene === "water"
          ? "Phân tử H₂O dạng gấp khúc"
          : scene === "atom"
            ? "Sơ đồ các lớp electron quanh hạt nhân"
            : scene === "osmosis"
              ? "Hai ngăn chất tan được ngăn bởi màng chọn lọc"
              : "Cốc phản ứng và các hạt chất rắn minh họa"
      }
    >
      {scene === "atom" ? (
        <g fill="none" stroke="currentColor">
          <ellipse
            cx="240"
            cy="170"
            rx="140"
            ry="60"
            transform="rotate(-25 240 170)"
          />
          <ellipse
            cx="240"
            cy="170"
            rx="140"
            ry="60"
            transform="rotate(55 240 170)"
          />
          <ellipse
            cx="240"
            cy="170"
            rx="140"
            ry="60"
            transform="rotate(105 240 170)"
          />
          <circle cx="240" cy="170" r="27" fill="#e97a4c" stroke="none" />
          {[0, 1, 2, 3, 4, 5].map((i) => (
            <circle
              key={i}
              cx={240 + Math.cos((i * Math.PI) / 3) * 125}
              cy={170 + Math.sin((i * Math.PI) / 3) * 70}
              r="8"
              fill="#2454d6"
              stroke="none"
            />
          ))}
        </g>
      ) : scene === "water" ? (
        <g>
          <path
            d="M240 130 145 205M240 130 335 205"
            stroke="#a5b8d4"
            strokeWidth="14"
          />
          <circle cx="240" cy="130" r="48" fill="#d9503c" />
          <circle
            cx="145"
            cy="205"
            r="30"
            fill="#fff"
            stroke="#98accb"
            strokeWidth="2"
          />
          <circle
            cx="335"
            cy="205"
            r="30"
            fill="#fff"
            stroke="#98accb"
            strokeWidth="2"
          />
          <text x="240" y="137" textAnchor="middle" fill="white" fontSize="22">
            O
          </text>
          <text
            x="145"
            y="212"
            textAnchor="middle"
            fill="#2454d6"
            fontSize="20"
          >
            H
          </text>
          <text
            x="335"
            y="212"
            textAnchor="middle"
            fill="#2454d6"
            fontSize="20"
          >
            H
          </text>
          <text
            x="240"
            y="280"
            textAnchor="middle"
            fill="#425577"
            fontSize="17"
          >
            104,5°
          </text>
        </g>
      ) : scene === "osmosis" ? (
        <g>
          <path
            d="M80 80V270H400V80"
            stroke="#5c7fae"
            fill="#d6e9f7"
            strokeWidth="3"
          />
          <path
            d="M240 80V270"
            stroke="#819483"
            strokeWidth="5"
            strokeDasharray="6 5"
          />
          {[0, 1, 2, 3].map((i) => (
            <circle
              key={i}
              cx={120 + (i % 2) * 50}
              cy={150 + Math.floor(i / 2) * 60}
              r="8"
              fill="#db663b"
            />
          ))}
          {Array.from({ length: 8 }, (_, i) => (
            <circle
              key={i}
              cx={275 + (i % 3) * 37}
              cy={125 + Math.floor(i / 3) * 47}
              r="8"
              fill="#db663b"
            />
          ))}
          <text
            x="240"
            y="310"
            textAnchor="middle"
            fontSize="18"
            fill="#2454d6"
          >
            Dòng nước thuần: {value < 1 ? "←" : value > 1 ? "→" : "⇄"}
          </text>
        </g>
      ) : (
        <g>
          <ellipse cx="240" cy="291" rx="112" ry="11" fill="#c1d0e7" />
          <path
            d="M165 65V260Q165 281 185 281H295Q315 281 315 260V65"
            fill="#fff"
            fillOpacity=".45"
            stroke="#6b8aae"
            strokeWidth="3"
          />
          <ellipse
            cx="240"
            cy="65"
            rx="75"
            ry="13"
            fill="none"
            stroke="#6b8aae"
            strokeWidth="3"
          />
          <path
            d="M168 155Q240 170 312 155V260Q312 278 294 278H186Q168 278 168 260Z"
            fill={
              scene === "copper" || scene === "redox"
                ? "#6cbee4"
                : scene === "neutralization"
                  ? "#81bba2"
                  : "#dcecf7"
            }
            fillOpacity=".8"
          />
          {[0, 1, 2, 3].map((i) => (
            <path
              key={i}
              d={`M285 ${100 + i * 35}h20`}
              stroke="#8098b6"
              strokeWidth="2"
            />
          ))}
          {scene !== "neutralization" &&
            Array.from({ length: 18 }, (_, i) => (
              <circle
                key={i}
                cx={185 + (i % 7) * 17}
                cy={250 + Math.floor(i / 7) * 9}
                r="4"
                fill={
                  scene === "copper"
                    ? "#2696d4"
                    : scene === "redox"
                      ? "#b26742"
                      : "#fff"
                }
              />
            ))}
          <text
            x="240"
            y="325"
            textAnchor="middle"
            fill="#425577"
            fontSize="15"
          >
            {scene === "silver"
              ? "AgCl · kết tủa trắng"
              : scene === "copper"
                ? "Cu(OH)₂ · kết tủa xanh"
                : scene === "redox"
                  ? "Cu · lớp đồng mới"
                  : "Màu pH quy ước"}
          </text>
        </g>
      )}
    </svg>
  );
}
export function BookCover({ book }: { book: ScienceBook }) {
  return (
    <div className={`science-book-cover cover-${book.id}`} aria-hidden="true">
      <div className="book-cover-spine" />
      <div className="book-cover-face">
        <div className="book-cover-imprint">
          <b>simlab.</b>
          <span>SÁCH TƯƠNG TÁC</span>
        </div>
        <div className="book-cover-title">
          <small>TẬP {book.edition}</small>
          <strong>{book.title}</strong>
          <span>{book.subtitle}</span>
        </div>
        <div className="book-cover-art">
          <BookFigure
            scene={
              book.id === "physics"
                ? "pendulum"
                : book.id === "chemistry"
                  ? "water"
                  : "plant"
            }
          />
        </div>
        <div className="book-cover-foot">
          <span>ĐỌC · CHẠM · HIỂU</span>
          <span>THPT</span>
        </div>
      </div>
      <div className="book-cover-pages" />
    </div>
  );
}
