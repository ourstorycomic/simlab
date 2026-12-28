"use client";
import React from "react";
import type {Experiment} from "@/lib/experiments";
import {getChemicalById} from "@/lib/chemicals";
import {practiceMaterialsReady} from "@/lib/guidedPractice";
import PracticeSteps from "./PracticeSteps";

export default function GuidedChemistryPractice({experiment, selectedIds, status, observation, onObservation, target, pending}: {
  experiment: Experiment; selectedIds: string[]; status: string; observation: string; onObservation: (text: string) => void; target?: string; pending?: boolean;
}) {
  const materials = practiceMaterialsReady(experiment, selectedIds);
  const complete = materials && status === "complete" && !pending;
  return <section className="guided-chemistry-practice" aria-label="Hướng dẫn bài thực hành">
    <header><div><span className="page-eyebrow">TỰ TAY THỰC HÀNH</span><h2>{experiment.name}</h2></div><span>{selectedIds.length}/{experiment.chemicalIds.length} chất đã chọn</span></header>
    <PracticeSteps steps={["Chọn đúng chất", "Thực hiện và quan sát", "Ghi nhận và trả lời"]} current={complete ? 2 : materials ? 1 : 0}/>
    {target && <p><strong>Yêu cầu của giáo viên:</strong> {target}</p>}
    <p role="status">{!materials ? "Tìm từng chất trong kho rồi nhấp hoặc kéo vào bàn. Bài chưa được làm thay cho em." : complete ? "Mô phỏng đã xong. Ghi hiện tượng em quan sát được, sau đó mở phiếu câu hỏi." : status === "reacting" ? "Theo dõi sự thay đổi trong dụng cụ. Chờ mô phỏng hoàn tất để ghi nhận." : pending ? "Phản ứng cần điều kiện khác. Đọc hướng dẫn và điều chỉnh Điều kiện thí nghiệm." : experiment.chemicalIds.length === 1 ? "Chất đã sẵn sàng. Chọn Đốt nóng để thực hiện bước tiếp theo." : "Đã chọn đủ chất. Bấm Phản ứng khi em sẵn sàng quan sát."}</p>
    <ul className="guided-materials">{experiment.chemicalIds.map(id => {const chemical = getChemicalById(id);return <li key={id} data-ready={selectedIds.includes(id)}>{selectedIds.includes(id) ? "✓ " : "○ "}{chemical?.formula || id} · {chemical?.name}</li>;})}</ul>
    <details open={!materials}><summary>Các bước và lưu ý</summary><ol>{experiment.steps.map((step, i) => <li key={i}>{step}</li>)}</ol>{experiment.note && <p className="form-note">{experiment.note}</p>}</details>
    {complete && <label className="form-field">Nhật ký quan sát của em<textarea rows={2} minLength={10} maxLength={2000} value={observation} onChange={event => onObservation(event.target.value)} placeholder="Màu sắc, khí, chất rắn hoặc nhiệt độ thay đổi như thế nào?"/><small>Viết ít nhất 10 ký tự bằng lời của em. Nhật ký sẽ được gửi kèm bài nộp.</small></label>}
  </section>;
}
