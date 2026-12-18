import assert from "node:assert/strict";
import { Quaternion, Vector3, MathUtils } from "three";
import { orientationQuaternion, relativePhoneAngles, assistedPhonePourPose, phoneBottlePose, followPhoneTilt, controlledPourGate } from "../src/lib/phoneControl";
import { DeviceSensorManager } from "../src/lib/deviceSensors";
import { phoneControllerPacket } from "../src/lib/phoneController";

const near = (actual: number, expected: number, message: string) =>
  assert.ok(Math.abs(actual - expected) < 1e-6, `${message}: ${actual} != ${expected}`);

// Changing compass heading rotates about world vertical, not the pour axis.
for (const beta of [0, 45, 60, 89, 90, 91, 120]) {
  for (const screen of [0, 90, -90, 180]) {
    const baseline = orientationQuaternion(17, beta, 0, screen);
    for (const alpha of [17, 90, 180, 270, 359]) {
      const angles = relativePhoneAngles(baseline, orientationQuaternion(alpha, beta, 0, screen));
      near(angles.roll, 0, `heading must not become side tilt at beta ${beta}, screen ${screen}`);
      near(angles.pitch, 0, "heading must not become forward tilt");
      const bottle = assistedPhonePourPose(phoneBottlePose(angles, [0, .3, .36]), [.32, -.05, .36], true);
      near(bottle.tilt, 0, "an upright bottle cannot tilt when the phone only changes heading");
    }
  }
}
console.log("PASS heading isolation: flat, angled, upright, past vertical, portrait and landscape");

for (const beta of [0, 60, 90]) {
  const baseline = orientationQuaternion(37, beta, 0);
  const forwardAxis = new Vector3(0, -Math.cos(MathUtils.degToRad(beta)), Math.sin(MathUtils.degToRad(beta)));
  for (const degrees of [-60, -30, 0, 30, 60]) {
    const side = baseline.clone().multiply(new Quaternion().setFromAxisAngle(forwardAxis, -MathUtils.degToRad(degrees)));
    const forward = baseline.clone().multiply(new Quaternion().setFromAxisAngle(new Vector3(1, 0, 0), MathUtils.degToRad(degrees)));
    near(relativePhoneAngles(baseline, side).roll, degrees, "physical sideways tilt keeps its sign");
    near(relativePhoneAngles(baseline, forward).pitch, degrees, "physical forward tilt keeps its sign");
    const turned = new Quaternion().setFromAxisAngle(new Vector3(0, 0, 1), 2).multiply(side);
    near(relativePhoneAngles(baseline, turned).roll, degrees, "turning a tilted phone does not change its tilt");
    near(relativePhoneAngles(baseline, baseline).roll, 0, "returning to neutral restores zero");
  }
}
console.log("PASS real tilt: signed side/forward motion, heading while tilted, and return to neutral");

const pouringPose = { position: [.32 - Math.sin(Math.PI / 4) * .18, .3, .36] as [number, number, number], tilt: -Math.PI / 4, pitch: 0 };
const pour = { armed: true, fresh: true, calibrated: true, shaking: false, receiver: [.32, -.05, .36] as [number, number, number], sourceFill: .65, targetFill: 0 };
assert.equal(controlledPourGate({ ...pour, ...pouringPose }).active, true);
for (const delta of [0, 1 / 120, 1 / 60, .05]) {
  const rotation = followPhoneTilt(pouringPose, { tilt: 0, pitch: 0 }, delta);
  near(rotation.tilt, 0, "neutral input clears the rendered tilt in the first frame");
  assert.equal(controlledPourGate({ ...pour, ...pouringPose, ...rotation }).active, false, "the old smoothed pose cannot continue pouring after straightening");
}
console.log("PASS rendered tilt/flow: a neutral sample stops the old pour in the first frame at every render rate");

const host = globalThis as unknown as { window?: unknown };
const previousWindow = host.window, previousNow = Date.now;
const handlers = new Map<string, (event: any) => void>();
let now = 10000;
host.window = { screen: { orientation: { angle: 0 } }, addEventListener: (type: string, cb: (event: any) => void) => handlers.set(type, cb), removeEventListener: () => {} };
Date.now = () => now;
const manager = new DeviceSensorManager();
try {
  manager.startListening();
  const emit = (alpha: number, beta: number, gamma = 0) => {
    now += 20;
    handlers.get("deviceorientation")!({ alpha, beta, gamma });
    return manager.getData();
  };
  emit(17, 40);
  emit(17, 90); // The user raised the phone after dismissing the permission prompt.
  assert.ok(Math.abs(manager.getData().pitch) > 10, "moving from the initial permission posture creates an offset before the first grip");
  assert.equal(manager.calibrateZero(), true, "a fresh grip may capture the current holding position");
  near(manager.getData().pitch, 0, "a new grip must not inherit the permission-prompt angle");
  for (const heading of [90, 180, 270, 359, 0]) {
    const data = emit(heading, 90);
    near(data.roll, 0, "upright native samples ignore heading drift");
    near(data.pitch, 0, "upright native samples ignore heading drift");
  }
  for (let i = 0; i < 12; i++) emit(0, 45);
  assert.ok(Math.abs(manager.getData().pitch) > 40, "real tilting still changes the pose");
  const tilted = manager.getData().pitch;
  now += 100;
  near(manager.getData().pitch, tilted, "holding a deliberate tilt never auto-recenters it");
  const straight = emit(200, 90);
  near(straight.pitch, 0, "one neutral event completely clears filtered forward tilt");
  near(straight.roll, 0, "one neutral event completely clears filtered sideways tilt");
  const input = { mode: "sensor" as const, trackingMode: "hand" as const, trackingEpoch: "new-grip", sensor: straight, touch: { x: 0, y: 0 }, manualRoll: 0, armed: true, networkReady: true, now };
  const packet = phoneControllerPacket(input);
  near(packet.pitch, 0, "the transmitted pose is neutral, not the last tilted frame");
  assert.equal(packet.pourArmed, true);
  assert.equal(phoneControllerPacket({ ...input, armed: false }).pourArmed, false, "release revokes control immediately");
  now += 651;
  assert.equal(manager.calibrateZero(), false, "recenter cannot certify an old sensor reading");
  assert.equal(manager.getData().calibrated, false);
  assert.equal(phoneControllerPacket({ ...input, sensor: manager.getData(), now }).pourArmed, false);
  emit(70, 90);
  assert.equal(manager.calibrateZero(), true, "fresh sensor data recovers normally after an interruption");
  manager.stopListening();
  manager.startListening();
  near(manager.getData().pitch, 0, "restarting the sensor clears the previous angle");
  assert.equal(manager.getData().calibrated, false);
  assert.equal(manager.getData().lastUpdated, 0);
  console.log("PASS native sensor lifecycle: fresh grip zero, heading drift, tilt/return without a residual, release, stale recenter rejection and restart");
} finally {
  manager.stopListening();
  host.window = previousWindow;
  Date.now = previousNow;
}
