import type { LeaderboardEntry } from "./leaderboardStorage";

export function leaderboardRows(entries: LeaderboardEntry[], mode: LeaderboardEntry["mode"], grade: number) {
  return entries.filter(entry => (entry.mode || "blitz") === mode &&
    (!grade || (grade === 8 ? entry.grade === 8 || entry.grade === 9 : entry.grade === grade)))
    .sort((a,b) => b.score-a.score || b.accuracy-a.accuracy || a.playedAt-b.playedAt);
}
export function sampleLeaderboardRow(id: string) { return id.startsWith("top-") || /^xp-\d+$/.test(id); }
