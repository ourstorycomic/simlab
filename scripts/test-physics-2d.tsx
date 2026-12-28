import assert from "node:assert/strict";
import React from "react";
import { renderToStaticMarkup } from "react-dom/server";
import {
  PHYSICS_2D_LESSONS,
  PHYSICS_2D_GROUPS,
  PHYSICS_2D_DYNAMIC,
  physics2DDefaults,
  physics2DLesson,
  normalizePhysics2DParameters,
  searchPhysics2DLessons,
  type Physics2DId,
} from "../src/lib/physics2dCatalog";
import {
  evaluatePhysics2D as evaluate,
  physics2DDuration,
  stepPhysics2D,
  physics2DPlot,
} from "../src/lib/physics2d";
import { initialSimulation, type Parameters } from "../src/lib/physicsStudio";
import Physics2DDiagram from "../src/app/physics/components/Physics2DDiagram";
import Physics2DPlot from "../src/app/physics/components/Physics2DPlot";
import Physics2DWorkbench from "../src/app/physics/components/Physics2DWorkbench";
import { PhysicsLessonContext } from "../src/components/workspace/PhysicsLessonSupport";
import PhysicsLessonIllustration from "../src/components/workspace/PhysicsLessonIllustration";
import PhysicsQuickStart from "../src/components/workspace/PhysicsQuickStart";
import Pendulum from "../src/app/physics/components/Pendulum";
import Circuit from "../src/app/physics/components/Circuit";
import Optics from "../src/app/physics/components/Optics";
import { PHYSICS_SWEEP_SECONDS,physicsPlaybackDelta,physicsSweepVariable,physicsSweepValue } from "../src/lib/physics2dPlayback";
import {retunePhysicsState} from "../src/lib/physicsLiveParameters";

let passed = 0;
test("live parameter changes preserve clock/state and spring phase; changed launch conditions start a fresh trajectory",()=>{
  const p=physics2DDefaults("spring"),s={...initialSimulation(p),time:3.71};
  const next:Parameters={...p,stiffness:p.stiffness*1.8};
  const tuned=retunePhysicsState("spring",p,next,s,"stiffness");
  assert.equal(tuned.time,s.time);
  assert.ok(Math.abs(evaluate("spring",p,s).pose.x-evaluate("spring",next,tuned).pose.x)<1e-10,"changing frequency cannot jump spring position");
  const again={...next,mass:next.mass*1.3},second=retunePhysicsState("spring",next,again,tuned,"mass");
  assert.ok(Math.abs(evaluate("spring",next,tuned).pose.x-evaluate("spring",again,second).pose.x)<1e-10);
  const later=stepPhysics2D("spring",again,second,.1);
  assert.ok(later.time>second.time&&Number.isFinite(evaluate("spring",again,later).pose.x));
  const pendulum=physics2DDefaults("pendulum"),motion={time:4,angle:.4,angularVelocity:.8};
  assert.deepEqual(retunePhysicsState("pendulum",pendulum,{...pendulum,length:2},motion,"length"),motion);
  const gas=physics2DDefaults("gas"),sweep=physicsSweepVariable("gas")!;
  const gasNext={...gas,volume:(sweep.min+sweep.max)/2};
  const midway=retunePhysicsState("gas",gas,gasNext,motion,"volume");
  assert.equal(midway.time,PHYSICS_SWEEP_SECONDS/2);
  assert.equal(physicsSweepValue("gas",midway.time)?.value,gasNext.volume,"auto sweep continues from manually chosen value");
  const shot=physics2DDefaults("projectile");
  assert.equal(retunePhysicsState("projectile",shot,{...shot,speed:shot.speed+1},motion,"speed").time,0);
  for(const lesson of PHYSICS_2D_LESSONS){const before=physics2DDefaults(lesson.id);for(const variable of lesson.variables){const next={...before,[variable.key]:variable.min};const s=retunePhysicsState(lesson.id,before,next,initialSimulation(before),variable.key);assert.ok(Object.values(s).every(Number.isFinite),lesson.id);}}
});
function test(name: string, run: () => void) {
  run();
  passed++;
  console.log("PASS", name);
}
function near(actual: number, expected: number, tolerance = 1e-8) {
  assert.ok(
    Math.abs(actual - expected) <= tolerance * Math.max(1, Math.abs(expected)),
    `${actual} != ${expected}`,
  );
}
const result = (id: Physics2DId, p = physics2DDefaults(id), time = 0) =>
  evaluate(id, p, { ...initialSimulation(p), time });
const original = new Set(["pendulum", "circuit", "optics"]);

test("closed-form clocks preserve elapsed time at 4/10/30/60 FPS, five-times speed and after dropped frames",()=>{
  near(physicsPlaybackDelta(1000,1250,5),1.25);
  near(physicsPlaybackDelta(1250,1000),0);
  near(physicsPlaybackDelta(NaN,1000),0);
  for(const id of Array.from(PHYSICS_2D_DYNAMIC)){
    const p=physics2DDefaults(id);
    for(const fps of [4,10,30,60]){
      let state=initialSimulation(p);
      for(let frame=1;frame<=fps;frame++)state=stepPhysics2D(id,p,state,physicsPlaybackDelta((frame-1)*1000/fps,frame*1000/fps,5));
      near(state.time,Math.min(5,physics2DDuration(id,p)));
    }
    const recovered=stepPhysics2D(id,p,initialSimulation(p),physicsPlaybackDelta(1000,2000));
    near(recovered.time,Math.min(1,physics2DDuration(id,p)));
    near(evaluate(id,p,recovered).plot,result(id,p,recovered.time).plot);
  }
});

test("every lesson exposes a named play/pause action next to the model, with honest labels for static investigations",()=>{
  for(const lesson of PHYSICS_2D_LESSONS){
    const component=lesson.id==="pendulum"?<Pendulum/>:lesson.id==="circuit"?<Circuit/>:lesson.id==="optics"?<Optics/>:<Physics2DWorkbench lesson={lesson}/>;
    const markup=renderToStaticMarkup(component);
    assert.ok(markup.includes('aria-label="Điều khiển phát thí nghiệm"'),lesson.id);
    assert.ok(markup.indexOf('class="experiment-stage"')<markup.indexOf('class="experiment-playback"'),lesson.id+" playback beside model");
    assert.ok(markup.indexOf('class="experiment-playback"')<markup.indexOf('class="experiment-readings"'),lesson.id+" playback above measurements");
    assert.ok(markup.includes(lesson.id==="circuit"?"Đóng mạch":PHYSICS_2D_DYNAMIC.has(lesson.id)||lesson.id==="pendulum"?"Chạy mô phỏng":"Chạy khảo sát"),lesson.id+" action");
    assert.ok(markup.includes("Space để chạy / dừng"));
  }
});

test("eight static investigations sweep a stated variable within bounds without changing other parameters",()=>{
  const ids=PHYSICS_2D_LESSONS.filter(lesson=>!original.has(lesson.id)&&!PHYSICS_2D_DYNAMIC.has(lesson.id));
  assert.equal(ids.length,8);
  for(const lesson of ids){
    const variable=physicsSweepVariable(lesson.id)!;
    assert.ok(variable,lesson.id);
    near(physicsSweepValue(lesson.id,-1)!.value,variable.min);
    near(physicsSweepValue(lesson.id,PHYSICS_SWEEP_SECONDS+1)!.value,variable.max);
    for(const time of [0,2.5,5,7.5,10]){
      const sample=physicsSweepValue(lesson.id,time)!;
      const p=physics2DDefaults(lesson.id),swept={...p,[sample.key]:sample.value};
      assert.ok(sample.value>=variable.min&&sample.value<=variable.max);
      for(const key of Object.keys(p))if(key!==sample.key)assert.equal(swept[key],p[key]);
      assert.ok(!/NaN/.test(renderToStaticMarkup(<Physics2DPlot id={lesson.id} p={swept} state={initialSimulation(p)}/>)),lesson.id);
    }
  }
  assert.equal(physicsSweepValue("spring",1),null);
});

test("oscilloscope curves hold a stable four-period window while their marker moves and keep the exact function",()=>{
  for(const id of ["spring","waves"] as const){
    const p=physics2DDefaults(id),state=initialSimulation(p),start=physics2DPlot(id,p,state),span=start.max-start.min;
    for(const fraction of [0,.01,.3,.99,1,2.2,4.9]){
      const time=Math.min(physics2DDuration(id,p),span*fraction),graph=physics2DPlot(id,p,{...state,time});
      assert.ok(time>=graph.min-1e-8&&time<=graph.max+1e-8);
      if(fraction<1){near(graph.min,start.min);near(graph.max,start.max);}
      near(graph.sample(time),result(id,p,time).plot);
    }
  }
});

test("20 complete lessons in six groups, unique links, procedures, questions and scientific sources", () => {
  assert.equal(PHYSICS_2D_LESSONS.length, 20);
  assert.equal(new Set(PHYSICS_2D_LESSONS.map((l) => l.id)).size, 20);
  for (const group of PHYSICS_2D_GROUPS)
    assert.ok(PHYSICS_2D_LESSONS.some((l) => l.category === group));
  for (const l of PHYSICS_2D_LESSONS) {
    assert.equal(physics2DLesson(l.id), l);
    assert.ok(l.variables.length >= 2);
    assert.ok(l.steps.length >= 3);
    assert.ok(l.formula && l.assumptions && l.question);
    assert.equal(new URL(l.source).hostname, "openstax.org");
    assert.ok(l.check.correct >= 0 && l.check.correct < l.check.options.length);
    assert.ok(l.check.explanation.length > 20);
  }
  assert.equal(physics2DLesson("missing"), undefined);
  assert.equal(searchPhysics2DLessons("roi tu do")[0].id, "freefall");
  assert.equal(searchPhysics2DLessons("RC")[0].id, "rc");
  assert.ok(
    searchPhysics2DLessons("PV=nRT").some((lesson) => lesson.id === "gas"),
  );
  assert.equal(searchPhysics2DLessons("", "Điện học").length, 3);
});
test("parameter input rejects NaN, clamps ranges and snaps discrete variables", () => {
  for (const lesson of PHYSICS_2D_LESSONS) {
    const defaults = physics2DDefaults(lesson.id);
    for (const v of lesson.variables) {
      near(
        normalizePhysics2DParameters(lesson.id, { ...defaults, [v.key]: NaN })[
          v.key
        ],
        v.value,
      );
      near(
        normalizePhysics2DParameters(lesson.id, {
          ...defaults,
          [v.key]: v.max + 100,
        })[v.key],
        v.max,
      );
      near(
        normalizePhysics2DParameters(lesson.id, {
          ...defaults,
          [v.key]: v.min - 100,
        })[v.key],
        v.min,
      );
    }
  }
  assert.equal(normalizePhysics2DParameters("waves", { mode: 1.3 }).mode, 1);
});
test("all 20 models produce four readings at initial, middle and final states", () => {
  for (const lesson of PHYSICS_2D_LESSONS) {
    const defaults = physics2DDefaults(lesson.id),
      variants = [
        defaults,
        ...lesson.variables.flatMap((v) => [
          { ...defaults, [v.key]: v.min },
          { ...defaults, [v.key]: v.max },
        ]),
      ];
    for (const p of variants)
      for (const fraction of [0, 0.5, 1]) {
        const end = physics2DDuration(lesson.id, p);
        assert.ok(Number.isFinite(end) && end > 0);
        const r = result(lesson.id, p, end * fraction);
        assert.equal(r.readings.length, 4);
        for (const reading of r.readings) {
          if (lesson.id === "refraction" || lesson.id === "optics") continue;
          assert.ok(
            Number.isFinite(reading.value),
            lesson.id + " " + reading.label,
          );
        }
      }
  }
});
test("simulation clock respects 0.5x/1x/2x/5x timing, pause inputs and finite end boundaries", () => {
  for (const id of Array.from(PHYSICS_2D_DYNAMIC)) {
    const p = physics2DDefaults(id),
      s = initialSimulation(p),
      end = physics2DDuration(id, p);
    near(stepPhysics2D(id, p, s, NaN).time, 0);
    near(stepPhysics2D(id, p, s, -1).time, 0);
    for (const rate of [0.5, 1, 2, 5])
      near(
        stepPhysics2D(id, p, s, (1 / 60) * rate).time,
        Math.min(end, (1 / 60) * rate),
      );
    near(stepPhysics2D(id, p, { ...s, time: end - 0.001 }, 0.05).time, end);
  }
});
test("free fall preserves energy, mass-independent fall time and v^2=2gh", () => {
  const p = physics2DDefaults("freefall"),
    end = physics2DDuration("freefall", p);
  near(end, Math.sqrt((2 * 20) / 9.81));
  near(physics2DDuration("freefall", { ...p, mass: 5 }), end);
  for (const f of [0, 0.2, 0.5, 1]) {
    const r = result("freefall", p, end * f);
    near(r.pose.kinetic + r.pose.potential, p.mass * p.gravity * p.height);
  }
  const landed = result("freefall", p, end + 10);
  near(landed.pose.height, 0);
  near(landed.pose.speed ** 2, 2 * p.gravity * p.height);
});
test("Newton trolley satisfies work-energy theorem and static friction threshold", () => {
  const p = {
      ...physics2DDefaults("newton"),
      force: 10,
      mass: 2,
      friction: 0.2,
    },
    r = result("newton", p, 0.7);
  near(r.pose.acceleration, (10 - 2 * 9.81 * 0.2) / 2);
  near(
    0.5 * p.mass * r.pose.speed ** 2,
    (p.force - r.pose.friction) * r.pose.distance,
  );
  near(result("newton", { ...p, force: 1 }, 4).pose.distance, 0);
  near(result("newton", p, 100).pose.distance, 5);
});
test("Hooke extension and elastic energy scale correctly with force and stiffness", () => {
  const p = physics2DDefaults("hooke"),
    a = result("hooke", p),
    b = result("hooke", { ...p, force: p.force * 2 }),
    c = result("hooke", { ...p, stiffness: p.stiffness * 2 });
  near(a.pose.extension, p.force / p.stiffness);
  near(b.pose.extension, 2 * a.pose.extension);
  near(b.pose.energy, 4 * a.pose.energy);
  near(c.pose.extension, a.pose.extension / 2);
});
test("series/parallel network satisfies Kirchhoff current and voltage laws", () => {
  const p: Parameters = {
      ...physics2DDefaults("network"),
      closed: 1,
      parallel: 1,
    },
    parallel = result("network", p),
    series = result("network", { ...p, parallel: 0 });
  near(parallel.pose.current, parallel.pose.i1 + parallel.pose.i2);
  assert.ok(parallel.pose.R < Math.min(p.resistance1, p.resistance2));
  near(series.pose.i1, series.pose.i2);
  near(series.pose.current * (p.resistance1 + p.resistance2), p.voltage);
  near(result("network", { ...p, closed: 0 }).pose.current, 0);
});
test("RC charge/discharge gives 63.2/36.8 percent at tau, signed current and dQ/dt=I", () => {
  const p = physics2DDefaults("rc"),
    tau = p.resistance * p.capacitance * 1e-6,
    charge = result("rc", p, tau),
    discharge = result("rc", { ...p, discharge: 1 }, tau);
  near(charge.pose.voltage / p.voltage, 1 - Math.exp(-1));
  near(discharge.pose.voltage / p.voltage, Math.exp(-1));
  assert.ok(discharge.pose.current < 0);
  const dt = tau * 1e-4;
  near(
    (result("rc", p, tau + dt).pose.charge -
      result("rc", p, tau - dt).pose.charge) /
      (2 * dt),
    charge.pose.current,
    1e-7,
  );
  near(result("rc", { ...p, resistance: p.resistance * 2 }).pose.tau, 2 * tau);
});
test("Young experiment converts nm/mm/metres, locates maxima/minima and inverse slit spacing", () => {
  const p = physics2DDefaults("interference"),
    base = result("interference", p),
    i = base.pose.spacing;
  near(i, 2.75);
  near(result("interference", { ...p, position: i }).pose.intensity, 1);
  near(result("interference", { ...p, position: i / 2 }).pose.intensity, 0);
  near(
    result("interference", { ...p, separation: p.separation * 2 }).pose.spacing,
    i / 2,
  );
});
test("ideal gas uses absolute temperature and litre conversion with PV and internal energy", () => {
  const p = physics2DDefaults("gas"),
    r = result("gas", p),
    compressed = result("gas", { ...p, volume: p.volume / 2 }),
    heated = result("gas", { ...p, temperature: p.temperature * 2 });
  near(
    r.pose.pressure * p.volume * 0.001,
    p.moles * 8.314462618 * p.temperature,
  );
  near(compressed.pose.pressure, 2 * r.pose.pressure);
  near(heated.pose.pressure, 2 * r.pose.pressure);
  near(r.pose.energy, 1.5 * r.pose.PV);
});
test("calorimetry conserves heat, approaches weighted equilibrium and reverses flow correctly", () => {
  const p = { ...physics2DDefaults("calorimetry"), mass1: 0.2, mass2: 0.6 },
    end = physics2DDuration("calorimetry", p);
  for (const f of [0, 0.1, 0.5, 1]) {
    const r = result("calorimetry", p, end * f);
    near(r.pose.Q1 + r.pose.Q2, 0, 1e-7);
    assert.ok(r.pose.T1 >= r.pose.T2);
  }
  near(result("calorimetry", p).pose.equilibrium, 35);
  const other = result("calorimetry", { ...p, conductance: 20 });
  near(other.pose.equilibrium, 35);
  assert.ok(
    result("calorimetry", { ...p, temp1: 10, temp2: 80 }, 1).pose.heatFlow < 0,
  );
});
test("hydrostatic pressure distinguishes gauge/absolute pressure and cm2-to-m2 force", () => {
  const p = physics2DDefaults("hydrostatics"),
    r = result("hydrostatics", p),
    wide = result("hydrostatics", { ...p, area: p.area * 2 });
  near(r.pose.gauge, 9810);
  near(r.pose.absolute - r.pose.gauge, 101325);
  near(r.pose.force, 19.62);
  near(wide.pose.gauge, r.pose.gauge);
  near(wide.pose.force, 2 * r.pose.force);
  near(result("hydrostatics", { ...p, depth: 0 }).pose.absolute, 101325);
});
test("plane reflection preserves equal angles and equal normal object/image distances", () => {
  for (const angle of [5, 35, 75]) {
    const r = result("reflection", {
      ...physics2DDefaults("reflection"),
      angle,
    });
    near(r.readings[0].value, r.readings[1].value);
    near(r.readings[2].value, r.readings[3].value);
  }
});
test("17 added workspaces render distinct schematics, controls, investigations and local quizzes", () => {
  for (const lesson of PHYSICS_2D_LESSONS.filter((l) => !original.has(l.id))) {
    const markup = renderToStaticMarkup(
      <PhysicsLessonContext.Provider value={lesson}>
        <Physics2DWorkbench lesson={lesson} />
      </PhysicsLessonContext.Provider>,
    );
    assert.ok(
      markup.includes(lesson.title.replaceAll("&", "&amp;")),
      lesson.id + " title",
    );
    assert.ok(
      markup.includes('id="physics-parameters"'),
      lesson.id + " controls",
    );
    assert.equal(
      (markup.match(/<dt>/g) || []).length,
      4,
      lesson.id + " readings",
    );
    assert.ok(markup.includes("Ghi số liệu"), lesson.id + " capture");
    assert.ok(markup.includes("Quy trình khảo sát"), lesson.id + " procedure");
    assert.ok(
      markup.includes("Tự kiểm tra kiến thức"),
      lesson.id + " self-check",
    );
    assert.ok(markup.includes(lesson.source), lesson.id + " source");
    assert.equal(
      (markup.match(/type="radio"/g) || []).length,
      lesson.check.options.length,
      lesson.id + " quiz options",
    );
    assert.ok(
      !markup.includes("Bàn thực hành chuyên dụng"),
      lesson.id + " has its own renderer",
    );
    assert.ok(!markup.includes("NaN"));
  }
});
test("all added diagrams and graphs stay valid across parameter limits, endpoints and total reflection", () => {
  for (const lesson of PHYSICS_2D_LESSONS.filter((l) => !original.has(l.id))) {
    const defaults = physics2DDefaults(lesson.id),
      variants = [
        defaults,
        ...lesson.variables.flatMap((v) => [
          { ...defaults, [v.key]: v.min },
          { ...defaults, [v.key]: v.max },
        ]),
      ];
    for (const p of variants) {
      const state = {
          ...initialSimulation(p),
          time: physics2DDuration(lesson.id, p),
        },
        r = evaluate(lesson.id, p, state),
        diagram = renderToStaticMarkup(
          <Physics2DDiagram
            id={lesson.id}
            p={p}
            result={r}
            time={state.time}
            onSet={() => {}}
          />,
        ),
        plot = renderToStaticMarkup(
          <Physics2DPlot id={lesson.id} p={p} state={state} />,
        );
      assert.ok(
        !/NaN|Infinity/.test(diagram + plot),
        lesson.id + " invalid SVG coordinate",
      );
      const model = physics2DPlot(lesson.id, p, state);
      assert.ok(model.max > model.min);
      assert.ok(
        Number.isFinite(model.sample(model.min)),
        lesson.id + " valid start of plot",
      );
    }
  }
  const p = { ...physics2DDefaults("refraction"), n1: 1.5, n2: 1, angle: 60 },
    r = result("refraction", p);
  assert.equal(r.pose.tir, 1);
  assert.ok(
    !renderToStaticMarkup(
      <Physics2DDiagram
        id="refraction"
        p={p}
        result={r}
        time={0}
        onSet={() => {}}
      />,
    ).includes("NaN"),
  );
});
test("all 20 catalogue previews have real geometry and no nested interactive controls", () => {
  const drawings = new Set<string>();
  for (const lesson of PHYSICS_2D_LESSONS) {
    const preview = renderToStaticMarkup(
      <PhysicsLessonIllustration id={lesson.id} />,
    );
    assert.ok(
      preview.includes(`<svg`),
      lesson.id + " has an apparatus preview",
    );
    assert.ok(preview.includes(`data-lesson-preview="${lesson.id}"`));
    assert.ok(!/NaN|Infinity|Bàn thực hành chuyên dụng/.test(preview));
    assert.ok(
      !/tabindex|role="button"|<button|<input/.test(preview),
      lesson.id +
        " decorative preview cannot steal focus from its catalogue row",
    );
    drawings.add(preview.slice(preview.indexOf("<svg")));
    const guide = renderToStaticMarkup(<PhysicsQuickStart lesson={lesson} />);
    assert.equal((guide.match(/<figure>/g) || []).length, 3);
    assert.ok(guide.includes("Ghi số liệu") && guide.includes("CSV"));
  }
  assert.equal(
    drawings.size,
    20,
    "each lesson has a distinct apparatus drawing",
  );
});
console.log(`\n${passed} physics 2D regression groups passed.`);
