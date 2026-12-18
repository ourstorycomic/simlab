import { mkdirSync, writeFileSync } from "node:fs";
import { labChemicals } from "../src/lib/chemicals";
import { getHeatingReaction, getReaction, type ReactionConditions } from "../src/lib/reactions";
import { experimentVideos } from "../src/lib/experimentVideos";
import { externalReactionVideos } from "../src/lib/externalReactionVideos";
const contexts: { label: string; value: ReactionConditions }[] = [
  { label: "Nhiệt độ phòng", value: {} },
  { label: "Đun nóng", value: { heated: true } },
  { label: "Axit đặc", value: { concentrated: true } },
  { label: "Đặc + đun nóng", value: { heated: true, concentrated: true } },
  { label: "Có mồi", value: { ignited: true } },
];
const pairs = [];
for (let i = 0; i < labChemicals.length; i++) for (let j = i + 1; j < labChemicals.length; j++) {
  const a = labChemicals[i], b = labChemicals[j];
  const cases = contexts.map(({label,value}) => ({label,result:getReaction(a,b,value)}));
  const live = cases.find((entry)=>entry.result && entry.result.type !== "none");
  if (!live?.result) continue;
  const withVideo = cases.find((entry)=>entry.result?.realVideo)?.result?.realVideo;
  pairs.push({ id:[a.id,b.id].sort().join("+"), chemicals:`${a.formula} + ${b.formula}`, names:`${a.name} + ${b.name}`, equation:live.result.equation,
    mediaStatus:withVideo ? "same-pair" : "missing", videoTitle:withVideo?.title || null, videoUrl:withVideo?.url || null, sourceUrl:withVideo?.sourceUrl || null,
    provider:withVideo ? withVideo.provider || "local" : null, match:withVideo?.match || null,
    note:withVideo?.description || null, conditions:cases.filter((entry)=>entry.result?.type !== "none" && entry.result).map((entry)=>entry.label),
  });
}
const heating=labChemicals.map((chemical)=>({chemical,result:getHeatingReaction(chemical)})).filter((entry)=>entry.result).map(({chemical,result})=>({id:chemical.id,chemical:chemical.formula,equation:result!.equation,videoUrl:result!.realVideo?.url||null,provider:result!.realVideo ? result!.realVideo.provider || "local" : null}));
const summary={localVideos:experimentVideos.length,onlineVideos:externalReactionVideos.length,supportedPairs:pairs.length,pairsWithVideo:pairs.filter((pair)=>pair.videoUrl).length,pairsWithLocalVideo:pairs.filter((pair)=>pair.provider==="local").length,pairsWithOnlineVideo:pairs.filter((pair)=>pair.provider==="youtube").length,pairsMissingVideo:pairs.filter((pair)=>!pair.videoUrl).length,heatingCases:heating.length,heatingWithVideo:heating.filter((row)=>row.videoUrl).length};
const report={summary,scope:"Các cặp đã được bộ quy tắc mô tả; không bao gồm cặp chưa có dữ liệu. Nguồn YouTube được đối chiếu tiêu đề, tác giả và metadata công khai; chưa kiểm tra toàn bộ nội dung phát lại. Cùng cặp chất vẫn cần đối chiếu nồng độ, trạng thái và thuốc thử bổ sung trong ghi chú video.",pairs,heating};
writeFileSync("src/data/reaction-media-coverage.json",JSON.stringify(report,null,2)+"\n");
mkdirSync("docs",{recursive:true});
writeFileSync("docs/REACTION_MEDIA_COVERAGE.md",`# Độ phủ video phản ứng\n\nBáo cáo sinh bằng \`npm run audit:media\`.\n\n- ${summary.localVideos} video WebM lưu tại dự án, ${summary.onlineVideos} nguồn YouTube phát qua trình phát của nhà cung cấp.\n- ${summary.pairsWithVideo}/${summary.supportedPairs} cặp được mô tả có nguồn cùng cặp chất (${summary.pairsWithLocalVideo} nguồn tại dự án, ${summary.pairsWithOnlineVideo} nguồn YouTube).\n- **${summary.pairsMissingVideo} cặp chưa có video đúng cặp**; giao diện ghi rõ và chỉ gợi ý video khác dưới nhãn tham khảo.\n- ${summary.heatingWithVideo}/${summary.heatingCases} trường hợp gia nhiệt có nguồn video.\n\n${report.scope}\n\nCó nguồn cùng cặp không có nghĩa mọi điều kiện đều trùng khớp: hãy đọc nồng độ, trạng thái, chất chỉ thị, xúc tác và thuốc thử bổ sung. Không khẳng định đã xem hết từng video hoặc có video cho mọi tổ hợp. Nguồn bên ngoài có thể thay đổi quyền nhúng; cửa sổ phát luôn có liên kết mở trang gốc.\n\n| Cặp chất | Video | Ghi chú điều kiện |\n|---|---|---|\n`+pairs.map((pair)=>`| ${pair.chemicals} | ${pair.videoUrl?`[${pair.videoTitle}](${pair.sourceUrl || pair.videoUrl})`:"**Chưa có video đúng cặp**"} | ${(pair.note || "—").replace(/\|/g,"/")} |`).join("\n")+"\n\n## Gia nhiệt\n\n| Chất | Nguồn video |\n|---|---|\n"+heating.map(row=>`| ${row.chemical} | ${row.videoUrl?`[Mở nguồn](${row.videoUrl})`:"**Chưa có video đúng chất**"} |`).join("\n")+"\n");
console.log(JSON.stringify(summary,null,2));
