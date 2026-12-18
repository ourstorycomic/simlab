import sources from "@/data/external-reaction-videos.json";
import type { RealVideoDemo } from "./reactions";

export interface ExternalReactionVideo {
  id: string;
  provider: "youtube";
  videoId: string;
  title: string;
  displayTitle: string;
  sourcePage: string;
  author: string;
  authorUrl: string;
  description: string;
  topic: string;
  duration: number;
  startSeconds?: number;
  checkedAt: string;
  /** Availability and reactants checked against public publisher metadata, not a full playback review. */
  verification: "publisher-metadata";
  pairs: string[][];
  heating?: string[];
  match: "exact" | "different-conditions";
}
export function youtubeVideoId(url: string) {
  try {
    const value = new URL(url);
    if (value.protocol !== "https:") return null;
    const id = value.hostname === "youtu.be" ? value.pathname.slice(1)
      : ["www.youtube.com", "youtube.com", "www.youtube-nocookie.com"].includes(value.hostname)
        ? value.pathname === "/watch" ? value.searchParams.get("v") : value.pathname.startsWith("/embed/") ? value.pathname.slice(7) : null
        : null;
    return id && /^[A-Za-z0-9_-]{11}$/.test(id) ? id : null;
  } catch { return null; }
}
export function youtubeEmbedUrl(url: string, startSeconds?: number) {
  const id = youtubeVideoId(url);
  const start = Number.isInteger(startSeconds) && startSeconds! > 0 && startSeconds! <= 10800 ? `&start=${startSeconds}` : "";
  return id ? `https://www.youtube-nocookie.com/embed/${id}?playsinline=1&rel=0${start}` : null;
}
export const externalReactionVideos = sources as ExternalReactionVideo[];
const reactionSources = new Map(externalReactionVideos.flatMap(video => video.pairs.map(pair => [pair.slice().sort().join("+"), video] as const)));
const heatingSources = new Map(externalReactionVideos.flatMap(video => (video.heating || []).map(id => [id, video] as const)));
export function externalVideoDemo(source: ExternalReactionVideo): RealVideoDemo {
  return { provider: "youtube", url: source.sourcePage, sourceUrl: source.sourcePage,
    title: source.displayTitle, sourceName: "YouTube", author: source.author, authorUrl: source.authorUrl,
    description: source.description, match: source.match, startSeconds: source.startSeconds };
}
export function externalVideoForReaction(a: string, b: string) {
  const source = a !== b ? reactionSources.get([a, b].sort().join("+")) : undefined;
  return source ? externalVideoDemo(source) : undefined;
}
export function externalVideoForHeating(id: string) {
  const source = heatingSources.get(id);
  return source ? externalVideoDemo(source) : undefined;
}
