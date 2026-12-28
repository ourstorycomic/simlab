"use client";
import React from "react";
import type { QuizQuestion } from "@/lib/experiments";
import { answerCorrect, type AssessmentAnswer, writtenQuestion } from "@/lib/assessment";

export default function AssessmentAnswerField({question: q, index, answer, finished, onChange}: {
  question: QuizQuestion; index: number; answer?: AssessmentAnswer; finished: boolean; onChange: (answer: AssessmentAnswer) => void;
}) {
  if (writtenQuestion(q)) return <div className="form-field">
    <label htmlFor={`written-answer-${index}`}>{q.kind === "equation" ? "Phương trình của em" : "Câu trả lời của em"}</label>
    <input id={`written-answer-${index}`} value={typeof answer === "string" ? answer : ""} disabled={finished} autoComplete="off" spellCheck={false}
      placeholder={q.kind === "equation" ? "Ví dụ: 2H2 + O2 -> 2H2O" : "Nhập câu trả lời ngắn"}
      onChange={event => onChange(event.target.value)} />
    <small>{q.kind === "equation" ? "Giữ đúng chữ hoa/thường và hệ số; dùng → hoặc -> đều được." : "Chấm theo đáp án và cách viết tương đương do giáo viên thiết lập."}</small>
    {finished && <p className="assessment-explanation">{answerCorrect(q, answer) ? "Chính xác." : `Đáp án: ${q.options[q.correctIndex]}`}</p>}
  </div>;
  return <div className="assessment-options">{q.options.map((option, oi) => <label key={oi}
    className={`assessment-choice ${answer === oi ? "is-selected" : ""} ${finished && oi === q.correctIndex ? "is-correct" : ""} ${finished && answer === oi && oi !== q.correctIndex ? "is-incorrect" : ""}`}>
    <input type="radio" name={`question-${index}`} checked={answer === oi} disabled={finished} onChange={() => onChange(oi)} />
    <span className="choice-letter">{String.fromCharCode(65 + oi)}</span><span>{option}</span>
  </label>)}</div>;
}
