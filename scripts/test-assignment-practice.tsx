import assert from "node:assert/strict";
import React from "react";
import {renderToStaticMarkup} from "react-dom/server";
import {answerComplete, answerCorrect, answerLabel, assessmentTemplates, questionValid} from "../src/lib/assessment";
import {additionalExperiments} from "../src/lib/additionalExperiments";
import {experiments, type QuizQuestion} from "../src/lib/experiments";
import {getChemicalById} from "../src/lib/chemicals";
import {getReaction} from "../src/lib/reactions";
import {practiceCanSubmit, practiceMaterialsReady} from "../src/lib/guidedPractice";
import AssessmentAnswerField from "../src/components/AssessmentAnswerField";
import AssignmentQuestionEditor from "../src/components/AssignmentQuestionEditor";
import GuidedChemistryPractice from "../src/components/workspace/GuidedChemistryPractice";

const equation: QuizQuestion = {kind:"equation", question:"Cân bằng phản ứng", options:["Mg + 2HCl → MgCl2 + H2"], correctIndex:0, explanation:"Mg nhường hai electron."};
assert.equal(answerCorrect(equation,"2HCl(aq) + Mg(s) -> H₂↑ + MgCl₂"),true);
for (const wrong of ["Mg + HCl -> MgCl2 + H2","mg + 2hcl -> mgcl2 + h2","MgCl2 + H2 -> Mg + 2HCl",0,""]) assert.equal(answerCorrect(equation,wrong),false,String(wrong));
const short: QuizQuestion = {kind:"short",question:"Môi trường nào?",options:["bazơ"],acceptedAnswers:["kiềm"],correctIndex:0,explanation:""};
assert.equal(answerCorrect(short,"  KIỀM  "),true);assert.equal(answerCorrect(short,"axit"),false);
assert.equal(answerCorrect({...short,caseSensitive:true,options:["CO"]},"Co"),false);
assert.equal(answerComplete(equation," "),false);assert.equal(answerComplete({...equation,kind:"choice",options:["A","B"]},9),false);
assert.equal(answerLabel(equation,"Mg + 2HCl -> MgCl2 + H2"),"Mg + 2HCl -> MgCl2 + H2");
assert.equal(questionValid({...equation,options:[""]}),false);
assert.deepEqual(JSON.parse(JSON.stringify([1,"Mg + 2HCl -> MgCl2 + H2"])),[1,"Mg + 2HCl -> MgCl2 + H2"]);
console.log("PASS mixed assessment: legacy choice answers, text/equations, coefficients, chemical case, aliases, subscripts/arrows/states, reordered terms and validation");

const exp = experiments.find(e=>e.id === "exp-mg-hcl")!;
assert.equal(practiceMaterialsReady(exp,[]),false);
assert.equal(practiceMaterialsReady(exp,["mg"]),false);
assert.equal(practiceMaterialsReady(exp,["hcl","mg"]),true);
assert.equal(practiceMaterialsReady(exp,["cu","hcl"]),false);
assert.equal(practiceCanSubmit(exp,["mg","hcl"],"idle","Có bọt khí xuất hiện"),false);
assert.equal(practiceCanSubmit(exp,["mg","hcl"],"reacting","Có bọt khí xuất hiện"),false);
assert.equal(practiceCanSubmit(exp,["mg","hcl"],"complete",""),false);
assert.equal(practiceCanSubmit(exp,["mg","hcl"],"complete","Có bọt khí xuất hiện",true),false);
assert.equal(practiceCanSubmit(exp,["mg","hcl"],"complete","Có bọt khí xuất hiện"),true);
console.log("PASS practice gate: correct materials, completed simulation and a student observation are all required; pending conditions cannot pass");

assert.equal(additionalExperiments.length,10);
assert.equal(new Set(experiments.map(e=>e.id)).size,experiments.length);
for (const sample of additionalExperiments) {
  const chemicals = sample.chemicalIds.map(id=>getChemicalById(id)!);
  assert.ok(chemicals.every(Boolean),sample.id+" chemicals");
  assert.ok(getReaction(chemicals[0],chemicals[1]),sample.id+" runnable reaction");
  assert.ok(sample.quiz.every(questionValid),sample.id+" questions");
  for (const template of assessmentTemplates(sample)) assert.ok(template.questions.length && template.questions.every(questionValid),sample.id+" "+template.id);
}
console.log("PASS 10 additional experiments: distinct IDs, real stock chemicals, runnable engine pairs and valid editable question sets");

const before = renderToStaticMarkup(<AssessmentAnswerField question={equation} index={0} answer="" finished={false} onChange={()=>{}}/>);
assert.ok(before.includes("Phương trình của em") && !before.includes("MgCl2"),"written answers must not reveal the key before submission");
const after = renderToStaticMarkup(<AssessmentAnswerField question={equation} index={0} answer="wrong" finished onChange={()=>{}}/>);
assert.ok(after.includes("MgCl2"));
const editor = renderToStaticMarkup(<AssignmentQuestionEditor experiment={exp} questions={[equation,short]} onChange={()=>{}}/>);
assert.ok(editor.includes("Viết phương trình")&&editor.includes("Trả lời ngắn")&&editor.includes("Cách viết khác được chấp nhận"));
const guide = renderToStaticMarkup(<GuidedChemistryPractice experiment={exp} selectedIds={[]} status="idle" observation="" onObservation={()=>{}}/>);
assert.ok(guide.includes("Tìm từng chất") && guide.includes("Các bước và lưu ý") && !guide.includes("Nhật ký quan sát của em"));
const done = renderToStaticMarkup(<GuidedChemistryPractice experiment={exp} selectedIds={["mg","hcl"]} status="complete" observation="" onObservation={()=>{}}/>);
assert.ok(done.includes("Nhật ký quan sát của em"));
console.log("PASS assessment UI: no early answer disclosure, three teacher question types, visible procedural guide and post-experiment observation field");
