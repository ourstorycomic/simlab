import React from "react";
import type { BookLesson } from "@/lib/books/catalog";
import type { LessonProgress } from "@/lib/books/progress";
import type { PageActivity } from "@/lib/books/pageActivities";

export default function BookReadingPanel({
  lesson,
  activity,
  leaf,
  state,
  onUpdate,
}: {
  lesson: BookLesson;
  activity?: PageActivity;
  leaf: number;
  state: LessonProgress;
  onUpdate: (patch: Partial<LessonProgress>) => void;
}) {
  const radio = React.useId();
  const correct = lesson.quiz.every((q, i) => state.answers[i] === q.correct);
  return (
    <article className="book-readable-content">
      {activity && (
        <section className="book-reading-task">
          <span>THAO TÁC TRÊN MÔ HÌNH</span>
          <h3>{activity.title}</h3>
          <p>{activity.prompt}</p>
          <p>{activity.why}</p>
        </section>
      )}
      {leaf === 0 && (
        <>
          <h3>Câu hỏi mở đầu</h3>
          <p>{lesson.question}</p>
          <h3>Mục tiêu</h3>
          <p>{lesson.goal}</p>
          <p>{lesson.task}</p>
        </>
      )}
      {(leaf === 1 || leaf === 2) && (
        <>
          <h3>{leaf === 1 ? "Điều đang quan sát" : "Giải thích hiện tượng"}</h3>
          <p>{lesson.paragraphs[leaf - 1]}</p>
          {leaf === 2 && (
            <aside>
              <strong>Tránh nhầm lẫn</strong>
              <p>{lesson.misconception}</p>
            </aside>
          )}
        </>
      )}
      {leaf === 3 && (
        <>
          <h3>Mối liên hệ cần nhớ</h3>
          <div className="book-reading-formula">{lesson.formula}</div>
          <p>{lesson.formulaNote}</p>
          <h3>Kết luận</h3>
          <p>{lesson.takeaway}</p>
        </>
      )}
      {leaf === 4 && (
        <>
          <h3>Đi từ quan sát đến giải thích</h3>
          {lesson.hotspots.map((point) => (
            <section key={point.label}>
              <h4>{point.label}</h4>
              <p>{point.description}</p>
            </section>
          ))}
        </>
      )}
      {leaf === 5 && (
        <div className="book-readable-quiz">
          {lesson.quiz.map((q, i) => (
            <fieldset key={q.question}>
              <legend>
                {i + 1}. {q.question}
              </legend>
              {q.options.map((option, answer) => (
                <label key={option}>
                  <input
                    type="radio"
                    name={`${radio}-${i}`}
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
                  <span>{option}</span>
                </label>
              ))}
              {state.answers[i] != null && (
                <p role="status" className="book-reading-feedback">
                  {state.answers[i] === q.correct ? "✓ Đúng. " : "Thử lại. "}
                  {q.explanation}
                </p>
              )}
            </fieldset>
          ))}
          <button
            className="ui-button ui-button-primary"
            disabled={!correct || state.completed}
            onClick={() => onUpdate({ completed: true })}
          >
            {state.completed ? "✓ Đã hoàn thành bài" : "Ghi nhận hoàn thành"}
          </button>
        </div>
      )}
      <a
        className="book-reading-source"
        href={lesson.source.url}
        target="_blank"
        rel="noreferrer"
      >
        Đối chiếu: {lesson.source.title} ↗
      </a>
    </article>
  );
}
