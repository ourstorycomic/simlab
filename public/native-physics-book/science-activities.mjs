import { scienceModel } from "./science-models.mjs";
import { activityKit } from "./activity-kit.mjs";
import { chemistryActivity } from "./chemistry-activities.mjs";
import { biologyActivity } from "./biology-activities.mjs";

export function mountScienceActivity(ctx, lesson, spec, send) {
  if (!spec) throw new Error("Trang này chưa có hoạt động tương tác.");
  ctx.group.userData.activityKind = spec.kind;
  ctx.group.userData.activityId = spec.id;
  if (spec.kind.startsWith("specimen-")) {
    scienceModel(ctx, lesson, send, { page: 0 });
    return { legacy: true, spec };
  }
  const api = activityKit(ctx, lesson, spec);
  api.send = send;
  if (
    ["atom", "water", "silver", "copper", "neutralization", "redox"].includes(
      lesson.scene,
    )
  )
    chemistryActivity(api);
  else biologyActivity(api);
  return api.finish();
}
