import { Euler, MathUtils, Quaternion, Vector3 } from "three";

export type Position3 = [number, number, number];
export const PHONE_SIGNAL_TIMEOUT = 650;
export interface PhoneMotion {
  trackingMode?: "touch" | "camera" | "inertial" | "hand";
  trackingEpoch?: string;
  orientationTracked?: boolean;
  positionX?: number;
  positionY?: number;
  positionZ?: number;
  pitch: number;
  roll: number;
  yaw?: number;
  touchX?: number;
  touchY?: number;
  pourArmed?: boolean;
  calibrated?: boolean;
  isShaking?: boolean;
  sessionId?: string;
  sequence?: number;
  sentAt?: number;
}
const clamp = (v: number, a: number, b: number) => Math.max(a, Math.min(b, v));

/** DeviceOrientation uses intrinsic Z-X'-Y'' rotation. Align with screen axes. */
export function orientationQuaternion(
  alpha: number,
  beta: number,
  gamma: number,
  screenAngle = 0,
) {
  return new Quaternion()
    .setFromEuler(
      new Euler(
        MathUtils.degToRad(beta),
        MathUtils.degToRad(gamma),
        MathUtils.degToRad(alpha),
        "ZXY",
      ),
    )
    .multiply(
      new Quaternion().setFromAxisAngle(
        new Vector3(0, 0, 1),
        -MathUtils.degToRad(screenAngle),
      ),
    );
}
export function relativePhoneAngles(baseline: Quaternion, current: Quaternion) {
  // A relative Euler rotation confuses compass heading with side tilt when
  // the phone is upright. Gravity in screen coordinates removes heading,
  // including magnetometer corrections and the beta=90° Euler singularity.
  const vertical = new Vector3(0, 0, 1);
  const neutralUp = vertical.clone().applyQuaternion(baseline.clone().invert());
  const liveUp = vertical.clone().applyQuaternion(current.clone().invert());
  const right = new Vector3(1, 0, 0).addScaledVector(neutralUp, -neutralUp.x);
  if (right.lengthSq() < 1e-8)
    right.set(0, 1, 0).addScaledVector(neutralUp, -neutralUp.y);
  right.normalize();
  const forward = new Vector3().crossVectors(right, neutralUp).normalize();
  const up = liveUp.dot(neutralUp), front = liveUp.dot(forward);
  return {
    pitch: -MathUtils.radToDeg(Math.atan2(front, up)),
    roll: -MathUtils.radToDeg(Math.atan2(liveUp.dot(right), Math.hypot(up, front))),
    yaw: 0, // Heading has no authority over the vessel's pour angle.
  };
}
export function phoneMotionFresh(updatedAt: number, now: number) {
  return (
    updatedAt > 0 && now >= updatedAt && now - updatedAt <= PHONE_SIGNAL_TIMEOUT
  );
}
/** Smooth deliberate tipping, but a neutral reading must stop the old pour now. */
export function followPhoneTilt(previous: { tilt: number; pitch: number }, target: { tilt: number; pitch: number }, delta: number) {
  if (Math.hypot(target.tilt, target.pitch) < 1e-6) return { tilt: 0, pitch: 0 };
  const blend = 1 - Math.exp(-18 * Math.max(0, delta));
  return {
    tilt: previous.tilt + (target.tilt - previous.tilt) * blend,
    pitch: previous.pitch + (target.pitch - previous.pitch) * blend,
  };
}
export function controlledTransferAmount(
  sourceFill: number,
  targetFill: number,
  delta: number,
  intensity: number,
) {
  return Math.max(
    0,
    Math.min(
      sourceFill,
      0.9 - targetFill,
      clamp(delta, 0, 0.05) * 0.18 * clamp(intensity, 0, 1),
    ),
  );
}
/** Pose follows signed angles; no automatic path toward a receiving vessel. */
export function phoneBottlePose(motion: PhoneMotion, rest: Position3) {
  const roll = clamp(Number.isFinite(motion.roll) ? motion.roll : 0, -75, 75);
  const pitch = clamp(
    Number.isFinite(motion.pitch) ? motion.pitch : 0,
    -60,
    60,
  );
  return {
    position: [
      rest[0] +
        clamp(motion.touchX || 0, -1, 1) * 0.72 +
        (motion.trackingMode === "inertial"
          ? clamp(motion.positionX || 0, -0.4, 0.4)
          : 0),
      rest[1] +
        0.04 +
        clamp(motion.touchY || 0, 0, 1) * 0.42 +
        (motion.trackingMode === "inertial"
          ? clamp(motion.positionY || 0, -0.2, 0.55)
          : 0),
      rest[2],
    ] as Position3,
    tilt: -MathUtils.degToRad(roll),
    pitch: MathUtils.degToRad(pitch),
  };
}
/** Matches the rendered vessel's XYZ rotation about its grip at y = 0.1. */
export function controlledVesselMouth(
  position: Position3,
  tilt: number,
  pitch: number,
  height = 0.28,
): Position3 {
  const r = height - 0.1;
  return [
    position[0] - Math.sin(tilt) * r,
    position[1] + 0.1 + Math.cos(pitch) * Math.cos(tilt) * r,
    position[2] + Math.sin(pitch) * Math.cos(tilt) * r,
  ];
}

/** Guided workbench plane: both forward tip and sideways tilt express pouring intent.
 * A deliberate sideways direction wins; forward tipping follows the receiving cup.
 * Small alignment assistance only engages near the cup while the user holds the bottle.
 */
export function assistedPhonePourPose(
  pose: { position: Position3; tilt: number; pitch: number },
  receiver: Position3,
  held: boolean,
  sourceHeight = .28,
  targetHeight = .24,
) {
  const inclination = Math.acos(clamp(Math.cos(pose.tilt) * Math.cos(pose.pitch), -1, 1));
  const towardRight = receiver[0] >= pose.position[0];
  const hasSidewaysDirection = Math.abs(pose.tilt) > MathUtils.degToRad(8) || (Math.abs(pose.pitch) < MathUtils.degToRad(12) && pose.tilt !== 0);
  const sign = hasSidewaysDirection ? Math.sign(pose.tilt) : towardRight ? -1 : 1;
  const result = { position: [...pose.position] as Position3, tilt: sign * Math.min(inclination, MathUtils.degToRad(100)), pitch: 0, assisted: false };
  const mouth = controlledVesselMouth(result.position, result.tilt, result.pitch, sourceHeight);
  const dx = receiver[0] - mouth[0], dz = receiver[2] - mouth[2];
  const distance = Math.hypot(dx, dz);
  const directed = -Math.sin(result.tilt) * (receiver[0] - result.position[0]) >= 0;
  if (held && directed && inclination >= MathUtils.degToRad(22) && mouth[1] > receiver[1] + targetHeight + .012 && distance < .17) {
    const strength = 1 - MathUtils.smoothstep(distance, .10, .17);
    const correction = Math.min(1, .10 / Math.max(distance, 1e-6)) * strength;
    result.position[0] += dx * correction;
    result.position[2] += dz * correction;
    result.assisted = distance * correction > .006;
  }
  return result;
}
/** Qualitative flow only: signed tilt must point toward the cup and mouth must clear its rim. */
export function controlledPourGate(input: {
  armed: boolean;
  fresh: boolean;
  calibrated: boolean;
  shaking: boolean;
  position: Position3;
  tilt: number;
  pitch: number;
  receiver: Position3;
  sourceFill: number;
  targetFill: number;
  sourceHeight?: number;
  targetHeight?: number;
}) {
  const mouth = controlledVesselMouth(
    input.position,
    input.tilt,
    input.pitch,
    input.sourceHeight,
  );
  const rimY = input.receiver[1] + (input.targetHeight ?? 0.24);
  const rightward = input.receiver[0] - input.position[0];
  const directed =
    Math.abs(rightward) < 0.025 || -Math.sin(input.tilt) * rightward > 0;
  const aligned =
    Math.hypot(mouth[0] - input.receiver[0], mouth[2] - input.receiver[2]) <
    0.075;
  const angle = Math.acos(clamp(Math.cos(input.tilt) * Math.cos(input.pitch), -1, 1));
  const stage = !input.fresh ? "offline"
    : !input.calibrated ? "calibrate"
    : input.sourceFill <= 0.001 ? "empty"
    : input.targetFill >= 0.9 ? "full"
    : input.shaking ? "shaking"
    : mouth[1] <= rimY + 0.012 ? "raise"
    : !directed || angle <= MathUtils.degToRad(22) ? "tilt"
    : !aligned ? "align"
    : !input.armed ? "ready" : "pouring";
  const hints = {
    offline: "Mất tín hiệu · đã dừng rót",
    calibrate: "Chưa có tư thế chuẩn · bật cảm biến và cân bằng 0° hoặc chọn bảng chạm",
    empty: "Lọ đã hết · chọn hóa chất để nạp lại",
    full: "Cốc đã đầy · làm sạch bàn trước lượt tiếp theo",
    shaking: "Đang lắc · giữ điện thoại ổn định để tiếp tục",
    raise: "Nâng bình lên một chút để miệng bình cao hơn vành cốc",
    tilt: !directed ? `Nghiêng bình về phía cốc bên ${rightward > 0 ? "phải" : "trái"}` : "Dốc điện thoại về trước hoặc nghiêng sang bên để rót",
    align: Math.abs(mouth[0] - input.receiver[0]) > .055
      ? `Dịch bình sang ${mouth[0] < input.receiver[0] ? "phải" : "trái"} · đưa đường chấm vào vòng trên cốc`
      : "Đưa đường chấm vào vòng trên cốc để rót",
    ready: "Đã canh miệng bình · bấm Cầm bình để rót",
    pouring: "Đang rót · dựng thẳng hoặc bấm Đặt xuống để dừng",
  };
  const active = stage === "pouring";
  return {
    active,
    stage,
    mouth,
    intensity: active
      ? clamp((angle - MathUtils.degToRad(18)) / MathUtils.degToRad(42), .12, 1)
      : 0,
    hint: hints[stage],
  };
}

/** Realtime and HTTP can deliver the same packet twice or out of order. */
export class PhonePacketOrder {
  private session: string | null = null;
  private sequence = -1;
  private fastestTransit = Infinity;
  reset() {
    this.session = null;
    this.sequence = -1;
    this.fastestTransit = Infinity;
  }
  accept(packet: PhoneMotion, receivedAt = Date.now()) {
    if (
      !packet.sessionId ||
      !Number.isSafeInteger(packet.sequence) ||
      packet.sequence! < 0
    )
      return false;
    if (this.session && this.session !== packet.sessionId) return false;
    if (packet.sequence! <= this.sequence) return false;
    if (Number.isFinite(packet.sentAt)) {
      const transit = receivedAt - packet.sentAt!;
      this.fastestTransit = Math.min(this.fastestTransit, transit);
      if (transit - this.fastestTransit > PHONE_SIGNAL_TIMEOUT) return false;
    }
    this.session = packet.sessionId;
    this.sequence = packet.sequence!;
    return true;
  }
}
