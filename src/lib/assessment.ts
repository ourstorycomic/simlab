import type { Experiment, QuizQuestion } from "./experiments";

export type AssessmentAnswer = number | string;
export const writtenQuestion = (q: QuizQuestion) => q.kind === "equation" || q.kind === "short";
export function answerComplete(q: QuizQuestion, answer: AssessmentAnswer | undefined) {
  return writtenQuestion(q) ? typeof answer === "string" && !!answer.trim() :
    typeof answer === "number" && Number.isInteger(answer) && answer >= 0 && answer < q.options.length;
}
export function normalizeAnswer(value: string, equation = false, caseSensitive = false) {
  let text = value.normalize("NFC").trim();
  if (!equation) return caseSensitive ? text.replace(/\s+/g, " ") : text.replace(/\s+/g, " ").toLocaleLowerCase("vi");
  text = text.replace(/[₀-₉]/g, c => String("₀₁₂₃₄₅₆₇₈₉".indexOf(c)))
    .replace(/<=>|⇌|⇄/g, "↔").replace(/=>|->|⟶|⟹|=/g, "→")
    .replace(/\((?:aq|s|l|g)\)/gi, "").replace(/[↑↓]/g, "").replace(/\s+/g, "");
  return text.split(/([→↔])/).map(side => /^[→↔]$/.test(side) ? side : side.split("+").map(term => term.replace(/^1(?=[A-Z(])/, "")).sort().join("+")).join("");
}
export function answerCorrect(q: QuizQuestion, answer: AssessmentAnswer | undefined) {
  if (!answerComplete(q, answer)) return false;
  if (!writtenQuestion(q)) return answer === q.correctIndex;
  const expected = [q.options[q.correctIndex], ...(q.acceptedAnswers || [])].filter(Boolean);
  return expected.some(value => normalizeAnswer(value, q.kind === "equation", q.caseSensitive) === normalizeAnswer(String(answer), q.kind === "equation", q.caseSensitive));
}
export function answerLabel(q: QuizQuestion, answer: AssessmentAnswer | undefined) {
  return typeof answer === "string" ? answer || "Chưa trả lời" :
    typeof answer === "number" ? q.options[answer] || "Chưa trả lời" : "Chưa trả lời";
}
export function questionValid(q: QuizQuestion) {
  return !!q.question.trim() && Number.isInteger(q.correctIndex) && q.correctIndex >= 0 && q.correctIndex < q.options.length &&
    (writtenQuestion(q) ? !!q.options[q.correctIndex]?.trim() : q.options.length >= 2 && q.options.every(o => !!o.trim()));
}
export function assessmentTemplates(experiment: Experiment): {id: string; name: string; questions: QuizQuestion[]}[] {
  const base = experiment.quiz.map(q => ({...q, options: [...q.options]}));
  const equations: QuizQuestion[] = experiment.subject === "chemistry" ? experiment.equations
    .filter(equation => /→|->|=/.test(equation))
    .map(equation => ({kind: "equation", question: "Viết phương trình phản ứng đã quan sát và cân bằng hệ số.", options: [equation], correctIndex: 0, explanation: experiment.theory})) : [];
  return [
    {id: "core", name: "Kiến thức nền", questions: base},
    ...(equations.length ? [{id: "equations", name: "Viết phương trình", questions: equations}] : []),
    {id: "observation", name: "Nhận biết hiện tượng", questions: [{question: "Hiện tượng nào phù hợp nhất với thí nghiệm này?", options: [experiment.expected, "Chỉ xảy ra sự nóng chảy của chất rắn ban đầu.", "Các chất giữ nguyên trạng thái, màu và nhiệt độ ban đầu.", "Dung môi bay hơi hoàn toàn, không tạo sản phẩm mới."], correctIndex: 0, explanation: experiment.theory}, ...base.slice(0, 1)]},
    {id: "mixed", name: "Phiếu tổng hợp", questions: [...base, ...equations]},
  ];
}
