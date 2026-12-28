import type {Experiment} from "./experiments";

const cases: {id: string; name: string; ids: string[]; grade: number; expected: string; equation: string; theory: string; badge: Experiment["badge"]; product: string}[] = [
  {id:"exp-hcl-naoh-practice",name:"Trung hòa HCl và NaOH",ids:["hcl","naoh"],grade:9,expected:"Hai dung dịch phản ứng tỏa nhiệt; không tạo kết tủa hay khí.",equation:"HCl + NaOH → NaCl + H2O",theory:"Ion H+ và OH− tạo nước. Nhiệt tỏa ra là dấu hiệu của phản ứng trung hòa, không thể suy ra nồng độ chỉ từ màu sắc.",badge:"heat",product:"NaCl"},
  {id:"exp-carbonate-acid",name:"Phân biệt khí từ muối carbonate",ids:["na2co3","hcl"],grade:9,expected:"Xuất hiện bọt khí carbon dioxide khi carbonate tác dụng với axit.",equation:"Na2CO3 + 2HCl → 2NaCl + CO2 + H2O",theory:"Ion carbonate nhận proton tạo CO2 và nước. Khí CO2 không phải hydrogen.",badge:"gas",product:"CO2"},
  {id:"exp-zinc-copper",name:"Kẽm đẩy đồng khỏi dung dịch",ids:["zn","cuso4"],grade:9,expected:"Đồng màu đỏ nâu bám trên kẽm, màu xanh của dung dịch nhạt dần.",equation:"Zn + CuSO4 → ZnSO4 + Cu",theory:"Kẽm hoạt động mạnh hơn đồng. Zn bị oxi hóa, ion Cu2+ bị khử thành đồng kim loại.",badge:"color",product:"Cu"},
  {id:"exp-iron-silver",name:"Quan sát tinh thể bạc trên sắt",ids:["fe","agno3"],grade:10,expected:"Bạc màu trắng xám xuất hiện trên bề mặt sắt.",equation:"Fe + 2AgNO3 → Fe(NO3)2 + 2Ag",theory:"Trong mô hình này, sắt nhường hai electron và hai ion bạc nhận electron để thành bạc kim loại.",badge:"precipitate",product:"Ag"},
  {id:"exp-iron-hydroxide",name:"Kết tủa nâu đỏ từ ion sắt(III)",ids:["fecl3","naoh"],grade:9,expected:"Xuất hiện kết tủa Fe(OH)3 màu nâu đỏ.",equation:"FeCl3 + 3NaOH → Fe(OH)3 + 3NaCl",theory:"Ion Fe3+ kết hợp với ba ion OH− tạo hydroxide sắt(III) ít tan. Phân biệt chất rắn này với màu của dung dịch ban đầu.",badge:"precipitate",product:"Fe(OH)3"},
  {id:"exp-calcium-carbonate",name:"Tạo kết tủa calcium carbonate",ids:["cacl2","na2co3"],grade:9,expected:"Hai dung dịch tạo chất rắn trắng CaCO3.",equation:"CaCl2 + Na2CO3 → CaCO3 + 2NaCl",theory:"Ion Ca2+ và CO3(2−) tạo calcium carbonate ít tan; ion sodium và chloride ở lại trong dung dịch.",badge:"precipitate",product:"CaCO3"},
  {id:"exp-sulfate-recognition",name:"Nhận biết ion sulfate",ids:["h2so4","bacl2"],grade:10,expected:"Kết tủa trắng BaSO4 xuất hiện.",equation:"H2SO4 + BaCl2 → BaSO4 + 2HCl",theory:"Ion Ba2+ tạo muối sulfate rất ít tan. Chỉ thực hành trong mô phỏng; muối barium hòa tan có độc tính.",badge:"precipitate",product:"BaSO4"},
  {id:"exp-silver-iodide",name:"So sánh kết tủa bạc iodide",ids:["agno3","ki"],grade:11,expected:"Xuất hiện kết tủa AgI màu vàng.",equation:"AgNO3 + KI → AgI + KNO3",theory:"Ag+ kết hợp với I− tạo bạc iodide ít tan. Màu vàng khác với bạc chloride trắng.",badge:"precipitate",product:"AgI"},
  {id:"exp-indicator-phenol",name:"Khám phá chất chỉ thị phenolphthalein",ids:["phenolphthalein","naoh"],grade:8,expected:"Chất chỉ thị chuyển sang màu hồng trong môi trường bazơ.",equation:"",theory:"Màu của phenolphthalein phụ thuộc pH. Đổi màu của chất chỉ thị không đồng nghĩa với tạo kết tủa.",badge:"color",product:"bazơ"},
  {id:"exp-copper-chloride-hydroxide",name:"Đổi anion, giữ dấu hiệu ion đồng(II)",ids:["cucl2","naoh"],grade:9,expected:"Xuất hiện kết tủa Cu(OH)2 màu xanh lam.",equation:"CuCl2 + 2NaOH → Cu(OH)2 + 2NaCl",theory:"Cu2+ kết hợp với OH− tạo hydroxide đồng(II) ít tan. Chloride không quyết định màu của kết tủa này.",badge:"precipitate",product:"Cu(OH)2"},
];

export const additionalExperiments: Experiment[] = cases.map(item => ({
  id:item.id,name:item.name,subject:"chemistry",description:item.theory,chemicalIds:item.ids,stepLabels:item.ids,
  expected:item.expected,badge:item.badge,grade:item.grade,chapter:"Khảo sát hiện tượng và giải thích phản ứng",lesson:item.name,
  note:"Đây là thực hành mô phỏng. Đọc nhãn hóa chất và lưu ý an toàn trước khi thao tác.",
  objectives:["Tự lựa chọn chất và khởi động mô phỏng", "Ghi hiện tượng bằng lời của mình", "Liên hệ hiện tượng với bản chất phản ứng"],
  equations:item.equation ? [item.equation] : [],theory:item.theory,
  steps:["Đọc nhiệm vụ và nhãn các chất cần dùng.","Tìm hai chất trong kho, lần lượt nhấp hoặc kéo vào bàn.","Bấm Phản ứng; theo dõi sự thay đổi trong dụng cụ.","Ghi nhật ký quan sát rồi hoàn thành phiếu đánh giá."],
  quiz:[{question:"Dấu hiệu nào phù hợp với thí nghiệm vừa làm?", options:[item.expected,"Chỉ có sự nóng chảy của chất rắn ban đầu.","Dung môi bay hơi hoàn toàn, không tạo sản phẩm mới.","Các chất giữ nguyên trạng thái, màu và nhiệt độ ban đầu."],correctIndex:0,explanation:item.theory},
    ...(item.equation ? [{kind:"equation" as const,question:"Viết và cân bằng phương trình phản ứng vừa quan sát.",options:[item.equation],correctIndex:0,explanation:item.theory}] : []),
    {kind:"short",caseSensitive:!!item.equation,question:item.equation ? "Viết công thức sản phẩm đặc trưng (muối, khí hoặc chất rắn) của phản ứng." : "Môi trường nào làm chất chỉ thị chuyển hồng?",options:[item.product],correctIndex:0,acceptedAnswers:item.product === "bazơ" ? ["bazo","kiềm","môi trường bazơ"] : [],explanation:item.theory}]
}));
