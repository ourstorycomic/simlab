"use client";
import React from "react";
import { ArrowRight, Check, ExternalLink } from "lucide-react";
import type { BookSpread } from "@/lib/books/popupBook";
import { BOOK_SPREAD_TITLES } from "@/lib/books/popupBook";
import type { LessonProgress } from "@/lib/books/progress";

export interface BookPaperProps {
  spread: BookSpread;
  state: LessonProgress;
  onUpdate: (patch: Partial<LessonProgress>) => void;
  onTurn: (direction: -1 | 1) => void;
}
export default function BookPaper({
  spread,
  state,
  onUpdate,
  onTurn,
}: BookPaperProps) {
  const { lesson, leaf, index } = spread;
  const instance = React.useId();
  const correct = lesson.quiz.every(
    (question, i) => state.answers[i] === question.correct,
  );
  return (
    <article
      className={`popup-paper-body leaf-${leaf}`}
      aria-label={`${lesson.title} — ${BOOK_SPREAD_TITLES[leaf]}`}
      onPointerDown={(event) => event.stopPropagation()}
      onPointerMove={(event) => event.stopPropagation()}
      onWheel={(event) => event.stopPropagation()}
      onTouchStart={(event) => {
        const target = event.currentTarget;
        const point = event.touches[0];
        target.dataset.swipeX = String(point.clientX);
        target.dataset.swipeY = String(point.clientY);
      }}
      onTouchEnd={(event) => {
        if (
          (event.target as HTMLElement).closest("button,a,input,textarea,label")
        )
          return;
        const x = Number(event.currentTarget.dataset.swipeX),
          y = Number(event.currentTarget.dataset.swipeY),
          point = event.changedTouches[0];
        if (
          Number.isFinite(x) &&
          Math.abs(point.clientX - x) > 65 &&
          Math.abs(point.clientY - y) < 40
        )
          onTurn(point.clientX < x ? 1 : -1);
      }}
    >
      <div className="popup-paper-running-head">
        <span>SIMLAB / {lesson.chapter}</span>
        <span>LỚP {lesson.grade}</span>
      </div>
      <div className="popup-paper-content">
        <div className="popup-paper-heading">
          <small>
            {String(spread.lessonIndex + 1).padStart(2, "0")} /{" "}
            {BOOK_SPREAD_TITLES[leaf]}
          </small>
          <h2>{lesson.title}</h2>
        </div>
        {leaf === 0 && (
          <>
            <p className="popup-paper-question">{lesson.question}</p>
            <div className="popup-paper-goal">
              <b>Đọc trang này để</b>
              <p>{lesson.goal}</p>
            </div>
            <aside className="popup-paper-margin">
              <b>Dự đoán trước khi thử</b>
              <p>{lesson.task}</p>
            </aside>
            <p className="popup-paper-direction">
              Trong khung mô hình, chọn <b>Chạy</b> hoặc đổi thông số để quan
              sát.
            </p>
          </>
        )}
        {leaf === 1 && (
          <>
            <p>{lesson.paragraphs[0]}</p>
            <aside className="popup-paper-margin">
              <b>Thử ngay trên mô hình</b>
              <p>{lesson.action}</p>
            </aside>
            <p className="popup-paper-direction">
              Chọn một cấu trúc trên mô hình hoặc lật trang để đọc lời giải
              thích.
            </p>
          </>
        )}
        {leaf === 2 && (
          <>
            <p>{lesson.paragraphs[1]}</p>
            <aside className="popup-paper-margin">
              <b>Một điều dễ nhầm</b>
              <p>{lesson.misconception}</p>
            </aside>
          </>
        )}
        {leaf === 3 && (
          <>
            <div className="popup-paper-formula">
              <small>MỐI LIÊN HỆ CẦN NHỚ</small>
              <strong>{lesson.formula}</strong>
              <p>{lesson.formulaNote}</p>
            </div>
            <div className="popup-paper-takeaway">
              <Check size={25} />
              <p>{lesson.takeaway}</p>
            </div>
            <aside className="popup-paper-margin">
              <b>Kiểm chứng lại một lần</b>
              <p>{lesson.task}</p>
            </aside>
          </>
        )}
        {leaf === 4 && (
          <>
            <p className="popup-paper-question">
              Đi từ điều nhìn thấy đến lời giải thích.
            </p>
            <ol className="popup-paper-parts">
              {lesson.hotspots.map((point, i) => (
                <li key={point.label}>
                  <span>{i + 1}</span>
                  <div>
                    <b>{point.label}</b>
                    <p>{point.description}</p>
                  </div>
                </li>
              ))}
            </ol>
            <a className="popup-paper-lab" href={lesson.lab.href}>
              {lesson.lab.label}
              <ArrowRight size={21} />
            </a>
            <a
              className="popup-paper-source"
              href={lesson.source.url}
              target="_blank"
              rel="noopener noreferrer"
            >
              Đối chiếu: {lesson.source.title}
              <ExternalLink size={14} />
            </a>
          </>
        )}
        {leaf === 5 && (
          <div className="popup-paper-quiz">
            {lesson.quiz.map((question, i) => (
              <fieldset key={question.question}>
                <legend>
                  {i + 1}. {question.question}
                </legend>
                {question.options.map((option, answer) => (
                  <label
                    key={option}
                    className={state.answers[i] === answer ? "is-selected" : ""}
                  >
                    <input
                      type="radio"
                      name={`popup-${lesson.id}-${i}-${instance}`}
                      checked={state.answers[i] === answer}
                      onChange={() => {
                        const answers: Record<string, number> = {
                          ...state.answers,
                          [i]: answer,
                        };
                        onUpdate({
                          answers,
                          completed:
                            state.completed &&
                            lesson.quiz.every(
                              (item, n) => answers[n] === item.correct,
                            ),
                        });
                      }}
                    />
                    <span>{String.fromCharCode(65 + answer)}</span>
                    {option}
                  </label>
                ))}
                {state.answers[i] !== undefined && (
                  <p
                    className={`popup-paper-feedback ${state.answers[i] === question.correct ? "is-correct" : ""}`}
                    role="status"
                  >
                    <b>
                      {state.answers[i] === question.correct
                        ? "Đúng. "
                        : "Thử lại. "}
                    </b>
                    {question.explanation}
                  </p>
                )}
              </fieldset>
            ))}
            <button
              className="popup-paper-complete"
              disabled={!correct || state.completed}
              onClick={() => onUpdate({ completed: true })}
            >
              <Check size={22} />
              {state.completed ? "Đã hoàn thành bài" : "Ghi nhận hoàn thành"}
            </button>
            <small>
              Trả lời đúng cả hai câu. Có thể lật lại các trang trước để đối
              chiếu.
            </small>
          </div>
        )}
      </div>
      <footer className="popup-paper-folio">
        <span>{BOOK_SPREAD_TITLES[leaf]}</span>
        <span>{String(index * 2 + 1).padStart(2, "0")}</span>
      </footer>
    </article>
  );
}
