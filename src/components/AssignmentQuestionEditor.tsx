"use client";
import React, {useState} from "react";
import type {Experiment, QuizQuestion} from "@/lib/experiments";
import {assessmentTemplates, writtenQuestion} from "@/lib/assessment";

export default function AssignmentQuestionEditor({experiment, questions, onChange}: {experiment?: Experiment; questions: QuizQuestion[]; onChange: (questions: QuizQuestion[]) => void}) {
  const [template, setTemplate] = useState("core");
  const update = (index: number, patch: Partial<QuizQuestion>) => onChange(questions.map((q, i) => i === index ? {...q, ...patch} : q));
  const templates = experiment ? assessmentTemplates(experiment) : [];
  return <section aria-label="Soạn câu hỏi đánh giá" className="assignment-question-editor">
    <div className="form-grid"><label className="form-field">Ngân hàng câu hỏi theo bài
      <select value={template} onChange={event => setTemplate(event.target.value)}>{templates.map(item => <option key={item.id} value={item.id}>{item.name} · {item.questions.length} câu</option>)}</select>
    </label><button type="button" className="ui-button" disabled={!experiment} onClick={() => {
      const selected = templates.find(item => item.id === template) || templates[0];
      if (selected) onChange([...questions, ...selected.questions.map(q => ({...q, options: [...q.options]}))]);
    }}>Thêm từ bài mẫu</button></div>
    <p className="form-note">Tùy chỉnh từng câu, đáp án và lời giải trước khi giao. Có thể phối hợp trắc nghiệm, phương trình và trả lời ngắn trong cùng một phiếu.</p>
    {questions.map((q, index) => <fieldset className="quiz-editor" key={index}>
      <legend>Câu {index + 1}</legend>
      <div className="form-grid"><label className="form-field">Dạng câu hỏi
        <select value={q.kind || "choice"} onChange={event => update(index, {kind: event.target.value as QuizQuestion["kind"], options: event.target.value === "choice" ? ["", "", "", ""] : [""], correctIndex: 0, acceptedAnswers: []})}>
          <option value="choice">Trắc nghiệm lựa chọn</option><option value="equation">Viết phương trình</option><option value="short">Trả lời ngắn</option>
        </select></label><button type="button" className="ui-button" aria-label={`Xóa câu ${index + 1}`} onClick={() => onChange(questions.filter((_, i) => i !== index))}>Xóa câu</button></div>
      <label className="form-field">Nội dung câu {index + 1}<textarea rows={2} value={q.question} onChange={event => update(index, {question: event.target.value})}/></label>
      {writtenQuestion(q) ? <>
        <label className="form-field">Đáp án chuẩn câu {index + 1}<input value={q.options[0] || ""} onChange={event => update(index, {options: [event.target.value], correctIndex: 0})}/></label>
        <label className="form-field">Cách viết khác được chấp nhận · mỗi dòng một đáp án<textarea rows={2} value={q.acceptedAnswers?.join("\n") || ""} onChange={event => update(index, {acceptedAnswers: event.target.value.split("\n")})}/></label>
        {q.kind === "short" && <label className="form-checkbox"><input type="checkbox" checked={!!q.caseSensitive} onChange={event => update(index, {caseSensitive: event.target.checked})}/>Phân biệt chữ hoa/thường (dùng khi hỏi công thức hóa học)</label>}
        <small>Phương trình phân biệt ký hiệu hoa/thường và hệ số. Trả lời ngắn chấm theo đáp án chuẩn/các cách viết ở trên, không tự chấm theo ý nghĩa.</small>
      </> : <div className="quiz-options">{q.options.map((option, oi) => <label key={oi}>
        <input type="radio" name={`answer-${index}`} checked={q.correctIndex === oi} aria-label={`Đáp án đúng ${String.fromCharCode(65 + oi)} câu ${index + 1}`} onChange={() => update(index, {correctIndex: oi})}/>
        <input value={option} aria-label={`Lựa chọn ${String.fromCharCode(65 + oi)} câu ${index + 1}`} placeholder={`Lựa chọn ${String.fromCharCode(65 + oi)}`} onChange={event => update(index, {options: q.options.map((o, i) => i === oi ? event.target.value : o)})}/>
      </label>)}</div>}
      <label className="form-field">Lời giải câu {index + 1}<textarea rows={2} value={q.explanation} onChange={event => update(index, {explanation: event.target.value})}/></label>
    </fieldset>)}
    <button type="button" className="ui-button" onClick={() => onChange([...questions, {kind: "choice", question: "", options: ["", "", "", ""], correctIndex: 0, explanation: ""}])}>+ Thêm câu hỏi tự soạn</button>
  </section>;
}
