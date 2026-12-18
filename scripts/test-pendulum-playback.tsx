import assert from "node:assert/strict";
import React from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { advancePendulum, pendulumLayout, pendulumFrame, pendulumDragAngle, PhysicsReadoutClock } from "../src/lib/pendulumPresentation";
import { pendulumEnergy } from "../src/lib/physics";
import { canvasCoordinates } from "../src/lib/canvasCoordinates";
import PendulumViewport from "../src/app/physics/components/PendulumViewport";

const p = { length: 2, mass: 2, gravity: 9.8, friction: 0 };
const near = (a: number, b: number, tolerance = 1e-6) => assert.ok(Math.abs(a - b) < tolerance, `${a} != ${b}`);
const initial = { angle: Math.PI / 3, velocity: 0 };
const energy = pendulumEnergy(initial.angle, 0, p.length, p.mass, p.gravity).total;
let reference = initial;
for (let i = 0; i < 60 * 60; i++) reference = advancePendulum(reference, p, 1 / 60);
for (const fps of [4, 10, 30, 60, 120, 144]) {
  let motion = initial, reads = 0;
  const clock = new PhysicsReadoutClock();
  for (let i = 0; i < fps * 60; i++) {
    motion = advancePendulum(motion, p, 1 / fps);
    if (clock.due(i * 1000 / fps)) reads++;
  }
  near(motion.angle, reference.angle, 1e-5);
  near(motion.velocity, reference.velocity, 1e-5);
  near(pendulumEnergy(motion.angle, motion.velocity, p.length, p.mass, p.gravity).total, energy, 1e-6);
  assert.ok(reads <= 601, "readouts are bounded at 10 Hz while motion advances at every frame");
  if (fps >= 30) assert.ok(reads < fps * 60 / 2, "the full controls no longer rerender at animation frequency");
}
console.log("PASS independent animation/readout clocks: 4–144 Hz, one-minute energy conservation and no slowed physics");

for (const [width, height] of [[300, 340], [375, 420], [900, 180], [1530, 324], [1900, 700]]) {
  const layout = pendulumLayout(width, height);
  for (const length of [1, 2, 5]) for (const mass of [.5, 2, 10]) for (const degrees of [-90, -45, 0, 45, 90]) {
    const motion = { angle: degrees * Math.PI / 180, velocity: 1.5 };
    const frame = pendulumFrame(motion, { ...p, length, mass }, layout);
    assert.ok(frame.x - frame.radius >= 0 && frame.x + frame.radius <= width);
    assert.ok(frame.y - frame.radius >= 0 && frame.y + frame.radius <= height);
    assert.ok(frame.y + Math.min(65, mass * p.gravity * 2) < height, "gravity arrows remain visible");
    assert.ok(frame.tensionY >= 0 && frame.tensionY <= height);
    const point = canvasCoordinates(frame.x + 17, frame.y + 29, { left: 17, top: 29, width, height }, layout.width, layout.height)!;
    near(pendulumDragAngle(point.x, point.y, layout), degrees);
  }
  const radius = pendulumFrame(initial, p, layout).radius;
  assert.ok(radius >= 18, "the bob stays large enough to see on every viewport");
}
console.log("PASS responsive apparatus: CSS-pixel bob/text sizes, visible vectors, matching drag coordinates and full ±90° travel");

const markup = renderToStaticMarkup(<PendulumViewport {...p} initialMotion={initial} playing={false} showVectors onDrag={() => {}} onDragStart={() => {}} onDragEnd={() => {}}/>);
assert.ok(markup.includes('class="pendulum-viewport"') && markup.includes('role="img"'));
assert.ok(markup.includes('font-size="13"') && markup.includes('l ='));
assert.ok(!markup.includes('NaN') && !markup.includes('undefined'));
assert.ok(markup.includes('Tỉ lệ minh họa'));
console.log("PASS initial SVG: visible apparatus and force labels, accessible description and honest scale label");
