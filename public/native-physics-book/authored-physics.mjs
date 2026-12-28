import {authoredKit} from "./authored-kit.mjs";
import {thermalScene,gasScene} from "./authored-thermal.mjs";
import {magneticScene,inductionScene,alternatingScene} from "./authored-electric.mjs";
import {electromagneticScene,mechanicsScene} from "./authored-waves.mjs";
import {nuclearScene} from "./authored-nuclear.mjs";

export const AUTHORED_PHYSICS_CHAPTERS={
  "vat-li-nhiet":{count:11,scene:thermalScene},"khi-li-tuong":{count:12,scene:gasScene},
  "tu-truong":{count:11,scene:magneticScene},"cam-ung-dien-tu":{count:12,scene:inductionScene},
  "xoay-chieu":{count:11,scene:alternatingScene},"song-dien-tu":{count:12,scene:electromagneticScene},
  "hat-nhan":{count:14,scene:nuclearScene},"on-tap-10-11":{count:12,scene:mechanicsScene},
};
export function authoredPhysicsScene(chapter,page,title){
  const definition=AUTHORED_PHYSICS_CHAPTERS[chapter];
  if(!definition||!Number.isInteger(page)||page<1||page>definition.count)throw new Error(`Missing authored model ${chapter}/${page}`);
  const scene=ctx=>definition.scene(authoredKit(ctx,`${chapter}/${page}`,title),page);
  scene.modelAuthor="SimLab";scene.modelSource="procedural-original";scene.modelId=`${chapter}/${page}`;
  return scene;
}
/** Replace scenes, never call the archived model functions (including lazy chapters). */
export function useAuthoredPhysicsModels(chapters){
  for(const chapter of chapters){
    if(!AUTHORED_PHYSICS_CHAPTERS[chapter.id])continue;
    const replace=()=>{
      const expected=AUTHORED_PHYSICS_CHAPTERS[chapter.id].count;
      if(chapter.pages.length!==expected)throw new Error(`Authored model catalogue differs for ${chapter.id}`);
      chapter.pages=chapter.pages.map((page,i)=>({...page,scene:authoredPhysicsScene(chapter.id,i+1,page.title)}));
    };
    if(chapter.load){const load=chapter.load.bind(chapter);chapter.load=async()=>{await load();replace();};}
    else replace();
  }
  return chapters;
}
