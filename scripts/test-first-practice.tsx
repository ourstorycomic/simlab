import assert from "node:assert/strict";
import { existsSync } from "node:fs";
import React from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { chemistryNextStep, chemistryStarters } from "../src/lib/practiceStarters";
import { experiments } from "../src/lib/experiments";
import { getChemicalById } from "../src/lib/chemicals";
import { getReaction } from "../src/lib/reactions";
import PracticeSteps from "../src/components/workspace/PracticeSteps";
import ChemistryBenchWelcome from "../src/components/workspace/ChemistryBenchWelcome";

// Each featured action must lead to an existing experiment with an observable result.
for(const starter of chemistryStarters){
  const experiment=experiments.find(row=>row.id===starter.id);
  assert.ok(experiment,starter.id);assert.equal(experiment.subject,"chemistry");
  const [a,b]=experiment.chemicalIds.map(id=>getChemicalById(id));assert.ok(a&&b);
  const result=getReaction(a,b);assert.ok(result&&!result.pendingConditions&&result.type!=="none",starter.id);
  assert.ok(result.observations.length>0&&result.equation);
}
const welcome=renderToStaticMarkup(<ChemistryBenchWelcome onOpen={()=>{}} onExamples={()=>{}} onStart={()=>{}}/>);
for(const starter of chemistryStarters)assert.ok(welcome.includes(starter.title)&&welcome.includes(starter.formula));
assert.equal((welcome.match(/class="starter-illustration"/g)||[]).length,3);
assert.ok(welcome.includes("Mô phỏng tự chạy khi đủ hai chất"),"instructions match the existing automatic reaction behavior");
assert.ok(!welcome.includes("03 · Bấm Phản ứng"),"do not teach an unnecessary action");
assert.equal(chemistryNextStep(false,false,false,false).step,0);
assert.match(chemistryNextStep(true,false,false,false).title,/thứ hai/);
assert.equal(chemistryNextStep(true,true,false,false).step,1);
assert.equal(chemistryNextStep(true,true,true,false).step,1);
assert.equal(chemistryNextStep(true,true,false,true).step,2);
const steps=renderToStaticMarkup(<PracticeSteps steps={["Chuẩn bị","Quan sát","Kết quả"]} current={1}/>);
assert.equal((steps.match(/aria-current="step"/g)||[]).length,1);
assert.equal((steps.match(/data-complete="true"/g)||[]).length,1);
assert.ok(existsSync("public/images/thumbnails/plant-cell.webp"));
console.log("PASS first practice: three real reaction samples, illustrated choices, correct automatic-run instructions, distinct empty/one/two/running/result states and one current step");
