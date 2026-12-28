"use client";
import React, { useState } from "react";
import { CheckCircle2, Send } from "lucide-react";
import Modal from "./workspace/Modal";
import AssessmentAnswerField from "./AssessmentAnswerField";
import {answerComplete, answerCorrect, type AssessmentAnswer} from "@/lib/assessment";
import type { Experiment, QuizQuestion } from "@/lib/experiments";
import type { Submission } from "@/lib/storage";

interface AssignmentQuizProps {
  experiment: Experiment;
  assignmentTitle: string;
  studentId: string | null;
  customQuiz?: QuizQuestion[];
  initialSubmission?: Submission | null;
  onSubmit: (
    correctCount: number,
    totalQuestions: number,
    answers: AssessmentAnswer[],
  ) => void;
  onClose: () => void;
}
export default function AssignmentQuiz({
  experiment,
  assignmentTitle,
  studentId,
  customQuiz,
  initialSubmission,
  onSubmit,
  onClose,
}: AssignmentQuizProps) {
  const questions = customQuiz?.length ? customQuiz : experiment.quiz;
  const [answers, setAnswers] = useState<AssessmentAnswer[]>(
    initialSubmission?.answers || [],
  );
  const [finished, setFinished] = useState(!!initialSubmission);
  const answered = questions.filter((_, index) =>
    answerComplete(questions[index], answers[index]),
  ).length;
  const correct = questions.reduce(
    (sum, q, index) => sum + Number(answerCorrect(q, answers[index])),
    0,
  );
  const score = questions.length
    ? Math.round((correct / questions.length) * 100) / 10
    : 0;
  const submit = () => {
    if (finished || !questions.length || answered !== questions.length) return;
    setFinished(true);
    if (studentId) onSubmit(correct, questions.length, answers);
  };
  return (
    <Modal
      title={assignmentTitle}
      description={`${experiment.name} · ${questions.length} câu hỏi đánh giá`}
      onClose={onClose}
      wide
    >
      <div className="ui-form">
        {finished && (
          <div className="quiz-result">
            <CheckCircle2 size={22} />
            <div>
              <strong>{score.toFixed(1)} / 10 điểm</strong>
              <p>
                Trả lời đúng {correct}/{questions.length} câu hỏi.
              </p>
            </div>
          </div>
        )}
        {questions.map((q, qi) => (
          <fieldset className="assessment-question" key={qi}>
            <legend>
              <span>Câu {qi + 1}</span> {q.question}
            </legend>
            <AssessmentAnswerField question={q} index={qi} answer={answers[qi]} finished={finished} onChange={answer => setAnswers(previous => {const next = [...previous]; next[qi] = answer; return next;})}/>
            {finished && q.explanation && (
              <p className="assessment-explanation">{q.explanation}</p>
            )}
          </fieldset>
        ))}
        {!questions.length && (
          <p className="form-note">
            Thí nghiệm này chưa có bộ câu hỏi đánh giá.
          </p>
        )}
        <div className="assessment-footer">
          <span>
            {finished
              ? "Kết quả bài thực hành"
              : `${answered}/${questions.length} câu đã trả lời`}
          </span>
          <div className="flex gap-2">
            <button type="button" className="ui-button" onClick={onClose}>
              {finished ? "Đóng kết quả" : "Làm tiếp sau"}
            </button>
            {!finished && (
              <button
                type="button"
                className="ui-button ui-button-primary"
                disabled={!questions.length || answered !== questions.length}
                onClick={submit}
              >
                <Send size={14} />
                {studentId ? "Nộp bài" : "Xem kết quả"}
              </button>
            )}
          </div>
        </div>
      </div>
    </Modal>
  );
}
