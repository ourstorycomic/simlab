import posters from "@/data/video-posters.json";
import { youtubeVideoId } from "./externalReactionVideos";
export function videoPoster(url: string) {
  const local = (posters as Record<string,{src:string;at:number;duration:number}>)[url];
  if (local) return local;
  const id = youtubeVideoId(url);
  return id ? { src: `https://i.ytimg.com/vi/${id}/hqdefault.jpg`, at: 0, duration: 0 } : null;
}
