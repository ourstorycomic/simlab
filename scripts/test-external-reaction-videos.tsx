import assert from "node:assert/strict";
import { createRequire } from "node:module";
import React from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { externalReactionVideos, externalVideoDemo, externalVideoForHeating, externalVideoForReaction, youtubeEmbedUrl, youtubeVideoId } from "../src/lib/externalReactionVideos";
import { videoForReaction } from "../src/lib/experimentVideos";
import { videoLibraryEntries, searchExperimentVideos } from "../src/lib/videoCatalog";
import { getChemicalById } from "../src/lib/chemicals";
import { getHeatingReaction, getReaction, type ReactionResult } from "../src/lib/reactions";
import { videoPoster } from "../src/lib/videoPosters";
import coverage from "../src/data/reaction-media-coverage.json";

const pairs=new Set<string>(), ids=new Set<string>();
let heatingCount=0;
for(const video of externalReactionVideos){
  assert.ok(!ids.has(video.videoId));ids.add(video.videoId);
  assert.equal(video.provider,"youtube");assert.equal(video.verification,"publisher-metadata");
  assert.equal(youtubeVideoId(video.sourcePage),video.videoId);
  assert.match(video.authorUrl,/^https:\/\/(www\.)?youtube\.com\//);
  assert.ok(video.author&&video.title&&video.displayTitle&&video.description);
  assert.ok(Number.isFinite(Date.parse(video.checkedAt)));
  assert.equal(video.match,"different-conditions","publisher metadata does not establish every simulated condition");
  assert.equal(externalVideoDemo(video).sourceUrl,video.sourcePage);
  assert.equal(videoPoster(video.sourcePage)?.src,`https://i.ytimg.com/vi/${video.videoId}/hqdefault.jpg`);
  assert.ok(Number.isFinite(video.duration)&&video.duration>=0);
  for(const pair of video.pairs){
    assert.equal(pair.length,2);assert.notEqual(pair[0],pair[1]);
    const key=pair.slice().sort().join("+");assert.ok(!pairs.has(key),key);pairs.add(key);
    const [a,b]=pair.map(id=>getChemicalById(id));assert.ok(a&&b,key);
    assert.ok([{}, {heated:true}, {concentrated:true}, {heated:true,concentrated:true}, {ignited:true}].some(context=>{const result=getReaction(a,b,context);return result&&result.type!=="none";}),key);
    assert.equal(externalVideoForReaction(...pair as [string,string])?.url,video.sourcePage);
    assert.equal(videoForReaction(pair[1],pair[0])?.url,video.sourcePage,"source must be available in both chemical orders");
  }
  for(const id of video.heating || []){
    assert.ok(getHeatingReaction(getChemicalById(id)!));assert.equal(externalVideoForHeating(id)?.url,video.sourcePage);heatingCount++;
  }
}
assert.equal(coverage.summary.onlineVideos,ids.size);
assert.equal(coverage.summary.pairsWithOnlineVideo,pairs.size);
assert.equal(videoLibraryEntries.length,coverage.summary.localVideos+ids.size);
assert.ok(searchExperimentVideos("Fe + AgNO3").some(video=>video.id==="yt-s4oo3gyppRU"));
assert.ok(searchExperimentVideos("cucl2").some(video=>video.id==="yt-roxe4gZP0Nw"));
assert.equal(videoForReaction("agno3","alcl3"),undefined,"chloride ion is not permission to substitute a different salt");
assert.equal(externalVideoForReaction("hcl","hcl"),undefined);
for(const bad of ["https://evil.example/watch?v=s4oo3gyppRU","https://youtube.com.evil.test/watch?v=s4oo3gyppRU","javascript:alert(1)","http://youtube.com/watch?v=s4oo3gyppRU","https://youtube.com/watch?v=bad"]){assert.equal(youtubeEmbedUrl(bad),null);assert.equal(videoPoster(bad),null);}
assert.ok(!youtubeEmbedUrl("https://youtu.be/s4oo3gyppRU",Number.NaN)!.includes("NaN"));

async function main(){
  const require=createRequire(import.meta.url);require.extensions[".css"]=()=>{};
  const {default:Modal}=await import("../src/components/RealReactionVideoModal");
  const {ReactionVideoResources}=await import("../src/components/ExperimentMedia");
  const reaction=getReaction(getChemicalById("fe")!,getChemicalById("agno3")!)!;
  const video=reaction.realVideo!;
  const card=renderToStaticMarkup(<ReactionVideoResources reaction={reaction}/>);
  assert.ok(card.includes("https://i.ytimg.com/vi/s4oo3gyppRU/hqdefault.jpg"));
  assert.ok(card.includes('loading="lazy"'));assert.ok(!/<iframe|<video/.test(card),"lists load thumbnails, not player streams");
  const modal=renderToStaticMarkup(<Modal isOpen onClose={()=>{}} video={video} reaction={reaction}/>);
  assert.ok(modal.includes("https://www.youtube-nocookie.com/embed/s4oo3gyppRU?playsinline=1&amp;rel=0"));
  assert.ok(modal.includes('referrerPolicy="strict-origin-when-cross-origin"'),"YouTube player requires an identifying referrer");
  assert.match(modal,/allowfullscreen=""/i);assert.ok(!modal.includes("autoplay"));assert.ok(!modal.includes("<video"));
  assert.ok(modal.includes('href="https://www.youtube.com/watch?v=s4oo3gyppRU"'),"original source remains accessible if embedding is restricted");
  assert.equal(renderToStaticMarkup(<Modal isOpen={false} onClose={()=>{}} video={video} reaction={reaction}/>),"");
  const timestamped=externalReactionVideos.find(source=>source.videoId==="roxe4gZP0Nw")!;
  assert.ok(youtubeEmbedUrl(timestamped.sourcePage,timestamped.startSeconds)!.endsWith("&start=145"));
  const localReaction=getReaction(getChemicalById("mg")!,getChemicalById("hcl")!) as ReactionResult;
  const local=renderToStaticMarkup(<Modal isOpen onClose={()=>{}} video={localReaction.realVideo!} reaction={localReaction}/>);
  assert.ok(local.includes("<video")&&!local.includes("<iframe"),"existing local WebM playback is preserved");
  console.log(`PASS ${ids.size} attributed online sources, ${pairs.size} exact reactant bindings, ${heatingCount} heating bindings; invalid providers rejected`);
  console.log("PASS lazy posters, no eager streams, privacy-enhanced official player, correct referrer, timestamp, source fallback and local player regression");
}
main().catch(error=>{console.error(error);process.exitCode=1;});
