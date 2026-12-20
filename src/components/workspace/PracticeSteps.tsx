import React from "react";
import { Check } from "lucide-react";

export default function PracticeSteps({ steps, current, label = "Các bước thực hành" }: { steps: readonly string[]; current: number; label?: string }) {
  return <ol className="practice-steps" aria-label={label}>
    {steps.map((step, index) => <li key={step} aria-current={index === current ? "step" : undefined} data-complete={index < current || undefined}>
      <span aria-hidden="true">{index < current ? <Check size={14}/> : index + 1}</span><b>{step}</b>
    </li>)}
  </ol>;
}
