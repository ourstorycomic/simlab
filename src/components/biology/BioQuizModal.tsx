"use client";
import React from "react";
import type {QuizQuestion} from "@/lib/experiments";
import {experiments} from "@/lib/experiments";
import {type Assignment, submitAssignment, recordSubmission, getCurrentUser, getSubmission} from "@/lib/storage";
import AssignmentQuiz from "../AssignmentQuiz";

export default function BioQuizModal({isOpen, onClose, assignment, quizQuestions, onSubmittedSuccess}: {
  isOpen: boolean; onClose: () => void; assignment: Assignment; quizQuestions: QuizQuestion[]; onSubmittedSuccess?: (score: number) => void;
}) {
  if (!isOpen) return null;
  const experiment = experiments.find(e => e.id === assignment.experimentId);
  const user = getCurrentUser();
  if (!experiment) return null;
  return <AssignmentQuiz experiment={experiment} assignmentTitle={assignment.title} customQuiz={quizQuestions}
    studentId={user?.role === "student" ? user.id : null} initialSubmission={user ? getSubmission(assignment.id, user.id) : null} onClose={onClose}
    onSubmit={(correctCount, totalQuestions, answers) => {
      if (!user || user.role !== "student") return;
      submitAssignment({assignmentId: assignment.id, studentId: user.id, correctCount, totalQuestions, answers, processScore: 10, safetyErrors: [], actionsLog: [`Hoàn thành phiếu đánh giá Sinh học: ${assignment.title}`]});
      const score = totalQuestions ? Math.round(correctCount / totalQuestions * 100) / 10 : 0;
      recordSubmission(user.id, score); onSubmittedSuccess?.(score);
    }}/>
}
