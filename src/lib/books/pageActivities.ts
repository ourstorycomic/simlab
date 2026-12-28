import type { BookSceneKind } from "./catalog";

export interface PageActivity {
  id: string;
  kind: string;
  title: string;
  prompt: string;
  why: string;
  control?: {
    label: string;
    unit: string;
    min: number;
    max: number;
    step: number;
    value: number;
  };
  choices?: { id: string; label: string; value?: number }[];
  correct?: string[];
  sequence?: string[];
  target?: number;
}
const range = (
  label: string,
  min: number,
  max: number,
  value: number,
  step = 1,
  unit = "",
) => ({ label, min, max, value, step, unit });
const choices = (...names: string[]) =>
  names.map((label, index) => ({ id: String(index), label, value: index }));
const page = (
  kind: string,
  title: string,
  prompt: string,
  why: string,
  extra: Partial<PageActivity> = {},
): PageActivity => ({ id: kind, kind, title, prompt, why, ...extra });
const intro = (scene: string, title: string, prompt: string) =>
  page(
    `specimen-${scene}`,
    title,
    prompt,
    "Xoay để quan sát tiêu bản. Các trang sau mở những mô hình và nhiệm vụ khác của cùng bài.",
  );

export const SCIENCE_PAGE_ACTIVITIES: Partial<
  Record<BookSceneKind, PageActivity[]>
> = {
  atom: [
    intro(
      "atom",
      "Bên trong một nguyên tử",
      "Đổi Z rồi đếm số proton và electron.",
    ),
    page(
      "nucleus",
      "Xưởng lắp hạt nhân",
      "Kéo hạt neutron để dựng carbon-14.",
      "Carbon luôn có 6 proton; thêm neutron đổi số khối nhưng không đổi nguyên tố.",
      { control: range("Số neutron", 6, 8, 6), target: 8 },
    ),
    page(
      "electron-shells",
      "Điền các lớp electron",
      "Chạm lớp electron để làm oxygen trung hòa.",
      "Oxygen có 8 proton. Nguyên tử trung hòa có 8 electron; sơ đồ lớp trong bài là 2, 6, không phải quỹ đạo thật.",
      { control: range("Electron", 0, 10, 0), target: 8 },
    ),
    page(
      "isotopes",
      "Ba đồng vị, cùng một nguyên tố",
      "Chọn carbon-13 trong ba hạt nhân.",
      "Carbon-12, carbon-13 và carbon-14 đều có Z = 6; số neutron lần lượt là 6, 7 và 8.",
      {
        choices: choices("Carbon-12", "Carbon-13", "Carbon-14"),
        correct: ["1"],
      },
    ),
    page(
      "ionization",
      "Điện tích thay đổi thế nào?",
      "Lấy bớt một electron để tạo Na⁺.",
      "Sodium có 11 proton. Mất một electron tạo Na⁺ với 10 electron; hạt nhân vẫn là sodium.",
      { control: range("Electron", 10, 12, 11), target: 10 },
    ),
    page(
      "particle-quiz",
      "Nhận diện hạt bằng điện tích",
      "Chạm hạt không mang điện.",
      "Proton mang điện dương, neutron trung hòa, electron mang điện âm. Kích thước trong mô hình đã được phóng đại.",
      { choices: choices("Proton", "Neutron", "Electron"), correct: ["1"] },
    ),
  ],
  water: [
    intro(
      "water",
      "Nhìn phân tử nước trong không gian",
      "Xoay để nhìn rõ hai liên kết O–H.",
    ),
    page(
      "water-angle",
      "Dựng góc H–O–H",
      "Kéo nguyên tử H tới góc gần 104,5°.",
      "Đây là dụng cụ dựng hình. Nước ở trạng thái thông thường có góc gần 104,5°; việc kéo không mô tả một phân tử bền ở mọi góc.",
      { control: range("Góc H–O–H", 80, 180, 150, 0.5, "°"), target: 104.5 },
    ),
    page(
      "lone-pairs",
      "Các miền electron quanh oxygen",
      "Mở hai cặp electron không liên kết.",
      "Oxygen trong H₂O có hai cặp electron liên kết và hai cặp không liên kết. Các miền được vẽ theo quy ước, không phải ảnh chụp electron.",
      { control: range("Cặp không liên kết", 0, 2, 0), target: 2 },
    ),
    page(
      "dipole",
      "Vì sao moment không triệt tiêu?",
      "Đổi góc và so sánh hai mũi tên với tổng của chúng.",
      "Trong mô hình hai vector có độ lớn bằng nhau, tổng bằng 2μ cos(θ/2). Khi thẳng 180°, chúng triệt tiêu; hình gấp khúc của nước cho tổng khác không.",
      { control: range("Góc giữa hai liên kết", 90, 180, 104.5, 0.5, "°") },
    ),
    page(
      "hydrogen-network",
      "Một mạng liên kết giữa các phân tử",
      "Kéo tách cụm nước; phân biệt thanh liền và nét đứt.",
      "Thanh liền ký hiệu liên kết cộng hóa trị O–H trong phân tử; nét đứt ký hiệu tương tác hydrogen giữa các phân tử. Khoảng cách chỉ minh họa.",
      { control: range("Tách các phân tử", 0, 1, 0, 0.05, "×") },
    ),
    page(
      "bond-quiz",
      "Tìm đúng loại liên kết",
      "Chạm vào liên kết hydrogen giữa hai phân tử.",
      "Liên kết hydrogen của ví dụ nối H ở một phân tử với vùng O ở phân tử khác; nó khác liên kết O–H bên trong phân tử.",
      {
        choices: choices("O–H trong phân tử", "Giữa hai phân tử"),
        correct: ["1"],
      },
    ),
  ],
  silver: [
    intro(
      "silver",
      "Hai dung dịch trước và sau khi trộn",
      "Quan sát diễn tiến tự chạy để nhận ra chất rắn mới.",
    ),
    page(
      "silver-ions",
      "Phóng vào hai dung dịch",
      "Chạm một loại ion để theo dõi nó.",
      "AgNO₃ và NaCl phân li trong nước. Các quả cầu chỉ biểu diễn loại ion và vị trí tương đối, không phải màu hoặc kích thước thật.",
      { choices: choices("Ag⁺", "NO₃⁻", "Na⁺", "Cl⁻") },
    ),
    page(
      "silver-cluster",
      "Từ ion đến cụm AgCl",
      "Kéo để ghép các cặp Ag⁺ và Cl⁻.",
      "AgCl có tỉ lệ ion 1:1. Cụm phóng đại là sơ đồ đếm thành phần, không biểu diễn ô mạng tinh thể chuẩn.",
      { control: range("Cặp AgCl", 0, 8, 0), target: 8 },
    ),
    page(
      "silver-limiting",
      "Chất nào hết trước?",
      "Thêm Cl⁻; tìm lúc 6 Ag⁺ vừa được dùng hết.",
      "Với 6 đơn vị Ag⁺ ban đầu, số đơn vị AgCl tạo thành là min(6, số Cl⁻). Cl⁻ thêm quá 6 sẽ còn dư trong sơ đồ.",
      { control: range("Đơn vị Cl⁻", 0, 10, 2), target: 6 },
    ),
    page(
      "filtration",
      "Chất rắn nằm đâu sau lọc?",
      "Kéo để cho hỗn hợp đi qua giấy lọc.",
      "Trong mô hình lọc lý tưởng, AgCl rắn được giữ trên giấy; nước và các ion hòa tan đi vào dịch lọc. Không mô phỏng kích thước lỗ lọc thực.",
      { control: range("Hỗn hợp đã lọc", 0, 1, 0, 0.05, "phần") },
    ),
    page(
      "spectator-silver",
      "Săn ion khán giả",
      "Chọn cả hai ion không bị biến đổi.",
      "Na⁺ và NO₃⁻ không thay đổi trong phương trình ion rút gọn Ag⁺ + Cl⁻ → AgCl.",
      { choices: choices("Ag⁺", "Cl⁻", "Na⁺", "NO₃⁻"), correct: ["2", "3"] },
    ),
  ],
  copper: [
    intro(
      "copper",
      "Dung dịch xanh có phải kết tủa?",
      "Quan sát cả màu lẫn trạng thái khi mô hình tự chuyển động.",
    ),
    page(
      "hydration",
      "Vỏ nước quanh ion Cu²⁺",
      "Chạm phân tử nước trong vỏ hydrat hóa.",
      "Ion Cu²⁺ trong nước được hydrat hóa. Sáu phân tử nước trong hình là mô hình phối trí đơn giản; hình học và kích thước đã được quy ước.",
      { choices: choices("Cu²⁺ ở giữa", "Nước phối trí"), correct: ["1"] },
    ),
    page(
      "copper-ratio",
      "Một Cu²⁺ cần mấy OH⁻?",
      "Ghép đủ OH⁻ cho 4 ion Cu²⁺.",
      "Mỗi Cu²⁺ cần 2 OH⁻ để tạo một đơn vị Cu(OH)₂. Với 4 Cu²⁺, cần 8 OH⁻ theo phương trình ion.",
      { control: range("Đơn vị OH⁻", 0, 10, 0), target: 8 },
    ),
    page(
      "suspension",
      "Nhìn chất rắn lơ lửng",
      "Quan sát hạt trong cốc; chọn Thử nghiệm để đổi lượng hạt và xem chùm sáng.",
      "Hạt Cu(OH)₂ phân tán có thể làm hỗn hợp đục. Chùm sáng chỉ minh họa tán xạ; không phải phép đo kích thước hạt hay nồng độ.",
      { control: range("Hạt rắn minh họa", 0, 16, 0) },
    ),
    page(
      "settling",
      "Lắng xuống không phải hòa tan",
      "Quan sát hạt tự lắng xuống đáy; kéo thanh diễn tiến trong Khám phá để đối chiếu trước và sau.",
      "Khi các hạt lắng, chất rắn vẫn còn. Hòa tan là quá trình khác. Tốc độ lắng và kích thước hạt trong hình không theo số đo thực.",
      { control: range("Diễn tiến lắng", 0, 1, 0, 0.05, "phần") },
    ),
    page(
      "copper-state-quiz",
      "Màu giống, trạng thái khác",
      "Chọn hình biểu diễn Cu(OH)₂ rắn.",
      "Ion đồng(II) hydrat hóa trong dung dịch khác với chất rắn Cu(OH)₂ mới tạo; màu xanh không đủ để kết luận trạng thái.",
      { choices: choices("Ion hydrat hóa", "Cụm Cu(OH)₂ rắn"), correct: ["1"] },
    ),
  ],
  neutralization: [
    intro(
      "neutralization",
      "Axit và bazơ trên bàn thực hành",
      "Đọc pH khi thay đổi thể tích NaOH.",
    ),
    page(
      "burette",
      "Một giọt từ buret",
      "Kéo van hoặc chạm van để thêm 0,5 mL mỗi lần.",
      "10 mL HCl 0,01 M được chuẩn độ bằng NaOH 0,01 M ở 25°C. Các giọt là ký hiệu thao tác, không phải thể tích của một giọt thật.",
      { control: range("NaOH đã thêm", 0, 20, 0, 0.1, "mL"), target: 10 },
    ),
    page(
      "neutral-ions",
      "Hai ion tạo thành nước",
      "Ghép OH⁻ với 6 đơn vị H₃O⁺.",
      "Theo H₃O⁺ + OH⁻ → 2H₂O, mỗi cặp tạo hai phân tử nước. Na⁺ và Cl⁻ là ion khán giả.",
      { control: range("Đơn vị OH⁻", 0, 9, 0), target: 6 },
    ),
    page(
      "titration-plot",
      "Dò bước nhảy trên đồ thị pH",
      "Kéo đầu dò tới điểm tương đương.",
      "pH được tính từ lượng ion dư và sự tự ion hóa của nước, với Kᵥ = 10⁻¹⁴. Đây là axit mạnh–bazơ mạnh lý tưởng, không đại diện mọi chuẩn độ.",
      { control: range("Thể tích NaOH", 0, 20, 0, 0.1, "mL"), target: 10 },
    ),
    page(
      "mole-cylinders",
      "Cùng thể tích đã đủ chưa?",
      "Đổi nồng độ NaOH và đọc thể tích vừa đủ.",
      "Cần 0,1 mmol OH⁻ để trung hòa lượng HCl của bài. Khi nồng độ NaOH gấp đôi, thể tích vừa đủ giảm một nửa.",
      {
        choices: [
          { id: "0", label: "0,005 M", value: 0.005 },
          { id: "1", label: "0,010 M", value: 0.01 },
          { id: "2", label: "0,020 M", value: 0.02 },
        ],
      },
    ),
    page(
      "ph-wells",
      "Tìm mẫu trung tính",
      "Chạm từng giếng để đọc pH rồi chọn mẫu trung tính.",
      "Ba mẫu lý tưởng có pH lần lượt 2, 7 và 12 ở 25°C. Thang màu là mã hóa, không phải màu tự nhiên của các dung dịch.",
      { choices: choices("Mẫu A", "Mẫu B", "Mẫu C"), correct: ["1"] },
    ),
  ],
  redox: [
    intro(
      "redox",
      "Một lớp đồng mới trên sắt",
      "Theo dõi lớp phủ và màu dung dịch.",
    ),
    page(
      "metal-surface",
      "Phóng to mặt tiếp xúc",
      "Kéo để thấy Fe rời bề mặt và Cu bám lại.",
      "Fe bị oxi hóa thành Fe²⁺; Cu²⁺ nhận electron tạo Cu kim loại. Vị trí hạt và diễn tiến chỉ có tính minh họa.",
      { control: range("Đơn vị đã phản ứng", 0, 4, 0) },
    ),
    page(
      "electron-transfer",
      "Chuyển đúng hai electron",
      "Chạm electron hoặc kéo để chuyển đủ hai hạt.",
      "Fe → Fe²⁺ + 2e⁻ và Cu²⁺ + 2e⁻ → Cu là hai bán phản ứng ghép cặp. Electron không biến mất hay được tạo từ hư không.",
      { control: range("Electron đã chuyển", 0, 2, 0), target: 2 },
    ),
    page(
      "spectator-redox",
      "Ion nào chỉ đứng ngoài?",
      "Chọn ion không đổi trong phản ứng thế.",
      "SO₄²⁻ là ion khán giả trong phương trình ion rút gọn của Fe với CuSO₄.",
      { choices: choices("Fe", "Cu²⁺", "SO₄²⁻"), correct: ["2"] },
    ),
    page(
      "metal-comparison",
      "Ba thanh kim loại, một dung dịch",
      "Chọn từng thanh để so sánh hiện tượng.",
      "Trong điều kiện dung dịch của ví dụ, Zn và Fe có thể đẩy Cu²⁺ thành Cu; thanh Cu trong chính dung dịch CuSO₄ không có phản ứng thế thuần này.",
      { choices: choices("Zn", "Fe", "Cu") },
    ),
    page(
      "redox-ledger",
      "Theo dấu nguyên tử trước và sau",
      "Kéo để phản ứng hết 4 đơn vị Cu²⁺.",
      "Số nguyên tử Fe và Cu của hệ được bảo toàn. Nguyên tử đổi dạng tồn tại; Fe không biến thành nguyên tố Cu.",
      { control: range("Đơn vị phản ứng", 0, 4, 0), target: 4 },
    ),
  ],
  plant: [
    intro(
      "plant",
      "Tiêu bản tế bào thực vật",
      "Xoay tiêu bản và chạm các cấu trúc.",
    ),
    page(
      "cell-layers",
      "Tách các lớp của tế bào",
      "Kéo tách để phân biệt thành, màng và phần bên trong.",
      "Thành tế bào nằm ngoài màng sinh chất. Sơ đồ tách lớp dùng để đọc vị trí; các phần không rời nhau như vậy ở tế bào sống.",
      { control: range("Tách lớp", 0, 1, 0, 0.05, "×") },
    ),
    page(
      "chloroplast",
      "Mở một lục lạp",
      "Kéo vỏ ngoài để thấy các chồng thylakoid.",
      "Lục lạp có hệ màng thylakoid trong chất nền. Vị trí và màu của cấu trúc được đơn giản hóa để học.",
      { control: range("Mở vỏ", 0, 1, 0, 0.05, "×") },
    ),
    page(
      "vacuole",
      "Không bào và sức trương",
      "Thay lượng nước tương đối để so sánh hình dạng.",
      "Nước vào làm không bào lớn và góp phần tạo sức trương lên thành. Đây là sơ đồ định tính, không tính áp suất tế bào thực.",
      { control: range("Nước tương đối", 0.3, 1, 0.6, 0.05, "×") },
    ),
    page(
      "plant-traffic",
      "Một chuyến đi của protein tiết",
      "Chạm đúng thứ tự: lưới nội chất → Golgi → túi tiết.",
      "Một số protein tiết được tổng hợp qua hệ lưới nội chất, xử lý và phân loại tại Golgi rồi vận chuyển bằng túi; không phải mọi protein đều đi tuyến này.",
      {
        choices: choices("Lưới nội chất", "Golgi", "Túi tiết"),
        sequence: ["0", "1", "2"],
      },
    ),
    page(
      "plant-organelle-quiz",
      "Tìm nơi quang hợp",
      "Chọn đúng bào quan trong ba mẫu phóng to.",
      "Lục lạp thực hiện quang hợp ở tế bào lá điển hình. Ty thể và nhân có chức năng khác.",
      { choices: choices("Nhân", "Lục lạp", "Ty thể"), correct: ["1"] },
    ),
  ],
  animal: [
    intro(
      "animal",
      "Tiêu bản tế bào động vật",
      "Xoay và chọn cấu trúc để đọc chức năng.",
    ),
    page(
      "lipid-membrane",
      "Cắt qua màng sinh chất",
      "Chọn O₂ hoặc đại phân tử để thử đi qua lớp lipid.",
      "Phân tử nhỏ không phân cực như O₂ có thể khuếch tán qua lớp lipid. Đại phân tử không tự đi xuyên qua lõi lipid; hình không mô phỏng mọi cơ chế vận chuyển.",
      { choices: choices("O₂", "Đại phân tử") },
    ),
    page(
      "mitochondrion",
      "Khám phá màng gấp nếp",
      "Kéo mở ty thể để nhìn màng trong và các mào.",
      "Màng trong ty thể có các nếp gấp gọi là mào. Ty thể tham gia chuyển hóa năng lượng, không tự tạo năng lượng từ hư không.",
      { control: range("Mở màng ngoài", 0, 1, 0, 0.05, "×") },
    ),
    page(
      "nuclear-pore",
      "Một cổng trên màng nhân",
      "Kéo để theo dõi RNA qua lỗ nhân.",
      "RNA có thể được vận chuyển qua phức hợp lỗ nhân; DNA nhiễm sắc thể được giữ trong nhân. Hình vận chuyển là sơ đồ, không mô tả đầy đủ cơ chế chọn lọc.",
      { control: range("RNA đi qua lỗ", 0, 1, 0, 0.05, "phần") },
    ),
    page(
      "golgi",
      "Xưởng phân loại và đóng gói",
      "Chạm chồng Golgi rồi chạm túi vận chuyển.",
      "Golgi xử lý, phân loại và đóng gói nhiều sản phẩm được chuyển tới nó. Túi vận chuyển giúp đưa chúng tới các đích thích hợp.",
      {
        choices: choices("Chồng Golgi", "Túi vận chuyển"),
        sequence: ["0", "1"],
      },
    ),
    page(
      "cell-comparison",
      "Hai tế bào đặt cạnh nhau",
      "Chọn cấu trúc có ở tế bào lá điển hình nhưng không ở tế bào động vật.",
      "Thành cellulose và lục lạp là những đặc điểm của tế bào lá trong ví dụ; không phải mọi tế bào thực vật đều có lục lạp.",
      {
        choices: choices("Màng sinh chất", "Thành và lục lạp"),
        correct: ["1"],
      },
    ),
  ],
  osmosis: [
    intro(
      "osmosis",
      "Hai phía của một màng",
      "Đổi nồng độ và theo hướng nước thuần.",
    ),
    page(
      "water-channel",
      "Ai qua được màng trong bài?",
      "Chạm nước hoặc chất tan để thử đi qua.",
      "Mô hình của bài cho nước đi qua màng và giữ chất tan lại. Đây là điều kiện đặt ra cho ví dụ thẩm thấu, không phải mọi loại màng.",
      { choices: choices("Nước", "Chất tan"), correct: ["0"] },
    ),
    page(
      "u-tube",
      "Khi cột nước dâng lên",
      "Tăng chênh lệch mức nước và xem lực đối kháng.",
      "Chênh lệch áp suất thủy tĩnh có thể cân bằng xu hướng thẩm thấu. Độ cao trong sơ đồ chỉ là tương đối, không dùng để suy ra áp suất thực.",
      { control: range("Mức chênh tương đối", 0, 1, 0, 0.05, "×") },
    ),
    page(
      "animal-tonicity",
      "Một tế bào trong ba môi trường",
      "Chọn môi trường và quan sát tế bào đổi thể tích.",
      "Tế bào động vật có thể co trong môi trường ưu trương và trương trong môi trường nhược trương. Mô hình dừng trước hiện tượng ly giải.",
      { choices: choices("Nhược trương", "Đẳng trương", "Ưu trương") },
    ),
    page(
      "plasmolysis",
      "Co nguyên sinh khác co cả thành",
      "Tăng độ ưu trương và nhìn khoảng hở bên trong thành.",
      "Khi mất nước, khối nguyên sinh có thể co và tách khỏi thành. Thành tương đối cứng không co cùng mức với phần nguyên sinh trong sơ đồ.",
      { control: range("Ưu trương tương đối", 0, 1, 0, 0.05, "×") },
    ),
    page(
      "dynamic-equilibrium",
      "Cân bằng có phải đứng yên?",
      "Quan sát hai dòng đang chuyển động rồi chọn kết luận đúng.",
      "Ở cân bằng động vẫn có trao đổi nước hai chiều; hai dòng cân bằng nên dòng thuần bằng không.",
      {
        choices: choices("Phân tử đứng yên", "Vẫn trao đổi hai chiều"),
        correct: ["1"],
      },
    ),
  ],
  photosynthesis: [
    page(
      "leaf-chamber",
      "Một chiếc lá nhận gì?",
      "Chạm ánh sáng, CO₂ và nước để xem đường vào lá.",
      "Lá quang hợp nhận năng lượng ánh sáng và sử dụng carbon từ CO₂ cùng nước. Sơ đồ giản lược các đường vận chuyển.",
      { choices: choices("Ánh sáng", "CO₂", "Nước") },
    ),
    page(
      "light-reaction",
      "Trên màng thylakoid",
      "Chạm photon để bắt đầu dòng năng lượng minh họa.",
      "Phản ứng phụ thuộc ánh sáng ở màng thylakoid dùng năng lượng ánh sáng; sự phân li nước góp phần cung cấp electron và giải phóng O₂. ATP, NADPH mang năng lượng và khả năng khử tới các quá trình khác.",
      { control: range("Ánh sáng tương đối", 0, 1, 0, 0.1, "×"), target: 1 },
    ),
    page(
      "calvin",
      "Một vòng cố định carbon",
      "Chạm đúng ba chặng của sơ đồ Calvin.",
      "Sơ đồ chỉ nêu cố định CO₂, khử và tái sinh chất nhận CO₂. Sản phẩm đường 3 carbon có thể được dùng để tổng hợp các chất hữu cơ.",
      {
        choices: choices("Cố định CO₂", "Khử", "Tái sinh"),
        sequence: ["0", "1", "2"],
      },
    ),
    page(
      "oxygen-tracer",
      "Oxygen thoát ra đến từ đâu?",
      "Chạm nguồn chứa oxygen được giải phóng thành O₂.",
      "O₂ giải phóng trong quang hợp có nguồn gốc từ nước. Màu nguyên tử dùng để theo dấu, không phải màu tự nhiên.",
      { choices: choices("Nước", "CO₂"), correct: ["0"] },
    ),
    page(
      "limiting-light",
      "Có ánh sáng đã đủ chưa?",
      "Tăng ánh sáng khi nguồn CO₂ còn ít.",
      "Min(ánh sáng, CO₂) ở đây là mô hình minh họa yếu tố giới hạn, không phải phương trình tốc độ quang hợp thực. Nhiệt độ và nhiều yếu tố khác được giữ ngoài mô hình.",
      {
        control: range("Ánh sáng tương đối", 0, 100, 20, 5, "đv"),
        choices: [
          { id: "0", label: "CO₂ ít", value: 20 },
          { id: "1", label: "CO₂ dồi dào", value: 100 },
        ],
      },
    ),
    page(
      "carbon-tracer",
      "Carbon nào đi vào chất hữu cơ?",
      "Chọn nguồn carbon để hoàn thiện khung đường.",
      "Carbon trong chất hữu cơ của quang hợp được cố định từ CO₂; nước và khoáng có các vai trò thiết yếu khác.",
      { choices: choices("CO₂", "Nước", "Khoáng đất"), correct: ["0"] },
    ),
  ],
  heart: [
    intro(
      "heart",
      "Cầm xoay tiêu bản tim",
      "Nhìn tim từ nhiều phía và chọn đường tuần hoàn.",
    ),
    page(
      "heart-route",
      "Đưa máu đi đúng tuyến",
      "Chạm: nhĩ phải → thất phải → phổi → nhĩ trái → thất trái → cơ thể.",
      "Hướng trái/phải theo cơ thể người. Đỏ và xanh chỉ mã hóa mức oxygen; máu người không có màu xanh.",
      {
        choices: choices(
          "Nhĩ phải",
          "Thất phải",
          "Phổi",
          "Nhĩ trái",
          "Thất trái",
          "Cơ thể",
        ),
        sequence: ["0", "1", "2", "3", "4", "5"],
      },
    ),
    page(
      "valve",
      "Một chiếc van mở theo áp suất",
      "Kéo đổi chiều chênh lệch áp suất để thử van.",
      "Van tim đóng/mở theo chênh lệch áp suất, giúp hạn chế dòng ngược. Đây là cơ cấu minh họa, không phải mô hình bệnh lý hay phép đo cá nhân.",
      { control: range("Chênh áp tương đối", -1, 1, 1, 0.1, "đv") },
    ),
    page(
      "double-circuit",
      "Hai vòng mắc nối tiếp",
      "Kéo hạt đánh dấu đi qua vòng phổi và vòng cơ thể.",
      "Tim phải đưa máu qua phổi rồi về tim trái; tim trái đưa máu qua cơ thể rồi về tim phải. Hai vòng phối hợp trong một hệ kín.",
      { control: range("Vị trí trong tuyến", 0, 1, 0, 0.01, "vòng") },
    ),
    page(
      "cardiac-phases",
      "Ba trạng thái của chu kỳ tim",
      "Chọn pha và xem trạng thái co giãn, các van.",
      "Các pha nhĩ co, thất co và giãn chung được đơn giản hóa. Trạng thái van phụ thuộc áp suất; sơ đồ không mô tả chi tiết các khoảng đẳng tích.",
      { choices: choices("Nhĩ co", "Thất co", "Giãn chung") },
    ),
    page(
      "vessel-quiz",
      "Tên mạch không chỉ do oxygen",
      "Chọn động mạch mang máu nghèo oxygen tới phổi.",
      "Động mạch phổi đưa máu rời tâm thất phải và mang máu nghèo oxygen; tĩnh mạch phổi đưa máu giàu oxygen về tim.",
      {
        choices: choices("Động mạch chủ", "Động mạch phổi", "Tĩnh mạch phổi"),
        correct: ["1"],
      },
    ),
  ],
  lungs: [
    intro(
      "lungs",
      "Nhìn hai phổi và khí quản",
      "Xoay tiêu bản để thấy đường dẫn khí.",
    ),
    page(
      "airway",
      "Đi theo cây phế quản",
      "Chạm lần lượt từ khí quản đến phế nang.",
      "Đường dẫn khí chia nhánh tới vùng trao đổi khí. Cây trong hình rút gọn rất nhiều nhánh của phổi thật.",
      {
        choices: choices("Khí quản", "Phế quản", "Tiểu phế quản", "Phế nang"),
        sequence: ["0", "1", "2", "3"],
      },
    ),
    page(
      "diaphragm",
      "Kéo cơ hoành trong mô hình bình chuông",
      "Kéo màng dưới xuống và quan sát bóng phổi nở.",
      "Mô hình bình chuông minh họa tăng thể tích khoang làm giảm áp suất và khí đi vào. Cơ thể thật không phải một bình cứng kín hoàn toàn.",
      { control: range("Kéo màng xuống", 0, 1, 0, 0.05, "×") },
    ),
    page(
      "alveolar-diffusion",
      "Cắt qua phế nang–mao mạch",
      "Chạm O₂ rồi CO₂ để theo dõi hai chiều khuếch tán.",
      "Ở điều kiện sinh lý của ví dụ, O₂ đi từ phế nang vào máu và CO₂ đi ngược lại theo chênh lệch áp suất riêng phần. Vị trí hạt là ký hiệu.",
      { choices: choices("O₂ vào máu", "CO₂ vào phế nang") },
    ),
    page(
      "alveolar-area",
      "Nhiều túi nhỏ giúp điều gì?",
      "Thêm phế nang và so sánh tổng diện tích minh họa.",
      "Với các túi cầu cùng bán kính trong sơ đồ, tổng diện tích tăng theo số túi. Phế nang thật không phải các quả cầu tách rời; mô hình không tính khả năng trao đổi khí của người.",
      { control: range("Túi cầu minh họa", 1, 8, 1) },
    ),
    page(
      "breathing-quiz",
      "Thông khí khác khuếch tán",
      "Chọn mô hình O₂ đi qua màng vào máu.",
      "Không khí đi trong đường dẫn khí là thông khí; phân tử khí qua màng phế nang–mao mạch là trao đổi nhờ khuếch tán.",
      {
        choices: choices("Khí trong đường dẫn", "O₂ qua màng"),
        correct: ["1"],
      },
    ),
  ],
};
export function bookPageActivities(scene: BookSceneKind): PageActivity[] {
  return SCIENCE_PAGE_ACTIVITIES[scene] || [];
}
