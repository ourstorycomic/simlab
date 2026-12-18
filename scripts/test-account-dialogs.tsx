import assert from "node:assert/strict";
import { createRequire } from "node:module";
import React from "react";
import { renderToStaticMarkup } from "react-dom/server";
import type { LeaderboardEntry } from "../src/lib/leaderboardStorage";
import { leaderboardRows, sampleLeaderboardRow } from "../src/lib/leaderboardView";

const entry = (id:string,grade:number,score:number,accuracy=90):LeaderboardEntry => ({id,userId:id,userName:`Người học ${id}`,userSchool:"Trường thực hành",score,accuracy,maxCombo:3,matchesCount:2,mode:"blitz",grade,playedAt:100});
const input=[entry("eight",8,150),entry("nine",9,200),entry("ten",10,300),entry("mixed",0,400),{...entry("campaign",10,500),mode:"campaign" as const},entry("precise",10,300,99)];
const original=input.map(item=>({...item}));
assert.deepEqual(leaderboardRows(input,"blitz",8).map(item=>item.id),["nine","eight"],"Lớp 8–9 includes both grades, without mixed-grade scores");
assert.deepEqual(leaderboardRows(input,"blitz",10).map(item=>item.id),["precise","ten"],"grade filter and score/accuracy ordering agree with the table labels");
assert.equal(leaderboardRows(input,"blitz",12).length,0);
assert.equal(leaderboardRows(input,"campaign",0).length,1);
assert.deepEqual(input,original,"filtering must not reorder stored results");
for(const id of ["top-b1","top-c2","top-s3","xp-1"])assert.equal(sampleLeaderboardRow(id),true);
for(const id of ["student-123","xp-user-123","xp-current-123"])assert.equal(sampleLeaderboardRow(id),false);
console.log("PASS ranking data: both lower-school grades, exact class filters, score/accuracy order, immutable input and explicit sample provenance");

async function main(){
  process.env.NEXT_PUBLIC_SUPABASE_URL ||= "https://ui-tests.invalid";
  process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY ||= "ui-test-placeholder";
  Object.assign(globalThis,{WebSocket:class { constructor(){throw new Error("Dialog rendering must never open a network connection");} }});
  const require=createRequire(import.meta.url);require.extensions['.css']=()=>{};
  const {default:AuthModal}=await import('../src/components/AuthModal');
  const {default:Leaderboard}=await import('../src/components/PracticeLeaderboard');
  const auth=renderToStaticMarkup(<AuthModal isOpen onClose={()=>{}} onSuccess={()=>{}}/>);
  assert.ok(auth.includes('<dialog')&&auth.includes('aria-labelledby='));
  assert.ok(auth.includes('autoComplete="username"')&&auth.includes('autoComplete="current-password"'));
  assert.ok(auth.includes('aria-label="Hiện mật khẩu"'));
  assert.equal((auth.match(/aria-selected="true"/g)||[]).length,1);
  assert.equal(renderToStaticMarkup(<AuthModal isOpen={false} onClose={()=>{}} onSuccess={()=>{}}/>),"");
  const props={activeTab:"blitz" as const,onTabChange:()=>{},grade:0,onGradeChange:()=>{},entries:[entry("top-b1",0,200),entry("eight",8,150)],xpEntries:[],currentUserId:"eight",profileHref:"/dashboard/student",playing:false,onClose:()=>{},onLogin:()=>{},onPractice:()=>{}};
  const ranks=renderToStaticMarkup(<Leaderboard {...props}/>);
  assert.equal((ranks.match(/role="tab"/g)||[]).length,4);
  assert.equal((ranks.match(/aria-selected="true"/g)||[]).length,1);
  assert.ok(ranks.includes('<table')&&ranks.includes('scope="col"'));
  assert.ok(ranks.includes('data-current="true"')&&ranks.includes('Bạn đang ở hạng 2'));
  assert.ok(ranks.includes('Mẫu')&&ranks.includes('không phải thành tích của học sinh thật'));
  const empty=renderToStaticMarkup(<Leaderboard {...props} entries={[]} grade={12}/>);
  assert.ok(empty.includes('Chưa có kết quả phù hợp')&&empty.includes('Xem tất cả kết quả'));
  const xp=renderToStaticMarkup(<Leaderboard {...props} activeTab="xp" currentUserId={undefined}/>);
  assert.ok(xp.includes('Điểm kinh nghiệm tích lũy')&&xp.includes('Đăng nhập'));
  assert.ok(!xp.includes('Lọc bảng xếp hạng theo khối lớp'));
  const playing=renderToStaticMarkup(<Leaderboard {...props} playing/>);
  assert.ok(playing.includes('Trở lại lượt đang chơi')&&!playing.includes('Luyện tập phản xạ'));
  console.log("PASS account/ranking semantics: native dialogs, named fields/password toggle, four tabs, real table, current user, honest examples, empty/XP/active-game states");
}
main().catch(error=>{console.error(error);process.exitCode=1;});
