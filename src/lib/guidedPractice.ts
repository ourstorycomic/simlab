import type {Experiment} from "./experiments";
export function practiceMaterialsReady(experiment: Experiment, selectedIds: string[]) {
  return experiment.chemicalIds.length > 0 && experiment.chemicalIds.every(id => selectedIds.includes(id)) && selectedIds.every(id => experiment.chemicalIds.includes(id));
}
export function practiceCanSubmit(experiment: Experiment, selectedIds: string[], status: string, observation: string, pendingConditions = false) {
  return practiceMaterialsReady(experiment, selectedIds) && status === "complete" && !pendingConditions && observation.trim().length >= 10;
}
