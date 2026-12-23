export type BookSubject = "physics" | "chemistry" | "biology";
export type BookSceneKind =
  | "pendulum"
  | "spring"
  | "circuit"
  | "refraction"
  | "waves"
  | "gas"
  | "atom"
  | "water"
  | "silver"
  | "copper"
  | "neutralization"
  | "redox"
  | "plant"
  | "animal"
  | "osmosis"
  | "photosynthesis"
  | "heart"
  | "lungs";
export interface BookQuestion {
  question: string;
  options: string[];
  correct: number;
  explanation: string;
}
export interface BookLesson {
  id: string;
  chapter: string;
  title: string;
  grade: 10 | 11 | 12;
  minutes: number;
  question: string;
  goal: string;
  paragraphs: [string, string];
  formula: string;
  formulaNote: string;
  takeaway: string;
  misconception: string;
  scene: BookSceneKind;
  action: string;
  control: {
    label: string;
    unit: string;
    min: number;
    max: number;
    step: number;
    value: number;
  };
  task: string;
  hotspots: { label: string; description: string }[];
  quiz: [BookQuestion, BookQuestion];
  source: { title: string; url: string };
  lab: { label: string; href: string };
  model?: string;
  videoPair?: [string, string];
}
export interface ScienceBook {
  id: BookSubject;
  title: string;
  subtitle: string;
  description: string;
  color: string;
  edition: string;
  chapters: string[];
  lessons: BookLesson[];
}
const physics = (page: string) => ({
  title: "OpenStax · College Physics 2e",
  url: `https://openstax.org/books/college-physics-2e/pages/${page}`,
});
const chemistry = (page = "4-2-classifying-chemical-reactions") => ({
  title: "OpenStax · Chemistry 2e",
  url: `https://openstax.org/books/chemistry-2e/pages/${page}`,
});
const biology = (page: string) => ({
  title: "OpenStax · Biology 2e",
  url: `https://openstax.org/books/biology-2e/pages/${page}`,
});
const q = (
  question: string,
  options: string[],
  correct: number,
  explanation: string,
): BookQuestion => ({ question, options, correct, explanation });
const control = (
  label: string,
  unit: string,
  min: number,
  max: number,
  step: number,
  value: number,
) => ({ label, unit, min, max, step, value });
const labPhysics = (id: string) => ({
  label: "Mở bàn thực hành",
  href: `/physics?mode=${id}`,
});
const labChemistry = (id: string) => ({
  label: "Thử phản ứng trong lab",
  href: `/lab?experiment=${id}`,
});

export const SCIENCE_BOOKS: ScienceBook[] = [
  {
    id: "physics",
    title: "Vật lý",
    subtitle: "Nhìn thấy quy luật",
    description:
      "Từ nhịp con lắc đến đường đi của ánh sáng. Thay đổi một đại lượng, hiểu một quy luật.",
    color: "#2454d6",
    edition: "01",
    chapters: ["Nhịp chuyển động", "Điện & ánh sáng", "Sóng & chất khí"],
    lessons: [
      {
        id: "con-lac",
        chapter: "Nhịp chuyển động",
        title: "Vì sao con lắc có nhịp riêng?",
        grade: 11,
        minutes: 7,
        scene: "pendulum",
        question: "Dây dài gấp bốn, chu kỳ có dài gấp bốn không?",
        goal: "Nhận ra yếu tố quyết định chu kỳ của con lắc đơn ở góc nhỏ.",
        paragraphs: [
          "Một quả nặng treo trên dây nhẹ, không dãn là mô hình con lắc đơn. Khi lệch khỏi vị trí cân bằng rồi được thả, thành phần tiếp tuyến của trọng lực kéo nó trở lại. Quán tính khiến nó đi qua vị trí thấp nhất và tiếp tục sang phía đối diện.",
          "Giữ gia tốc trọng trường không đổi và chỉ xét góc lệch nhỏ, chu kỳ tăng theo căn bậc hai của chiều dài dây. Khối lượng quả nặng không xuất hiện trong công thức này. Tăng chiều dài lên bốn lần làm chu kỳ tăng hai lần; ở góc lớn, công thức góc nhỏ chỉ còn là gần đúng.",
        ],
        formula: "T₀ = 2π√(ℓ/g)",
        formulaNote:
          "T₀: s · ℓ: m · g = 9,81 m/s². Mô hình dùng biên độ 10°, bỏ qua ma sát.",
        takeaway:
          "Dây dài hơn → dao động chậm hơn. Khối lượng không quyết định chu kỳ góc nhỏ.",
        misconception:
          "Một lượt đi từ biên này sang biên kia mới là nửa chu kỳ, chưa phải một chu kỳ.",
        action:
          "Kéo thanh chiều dài, rồi bấm Chạy. Theo dõi cùng một nhịp dao động.",
        control: control("Chiều dài dây", "m", 0.5, 2, 0.1, 1),
        task: "Đổi dây từ 0,5 m lên 2 m. So sánh hai giá trị chu kỳ.",
        hotspots: [
          {
            label: "Điểm treo",
            description:
              "Mốc cố định. Chiều dài ℓ được đo từ điểm treo đến tâm quả nặng.",
          },
          {
            label: "Quả nặng",
            description:
              "Đổi hướng chuyển động tại hai biên; có tốc độ lớn nhất khi qua vị trí cân bằng.",
          },
        ],
        quiz: [
          q(
            "Dây dài gấp 4 thì chu kỳ góc nhỏ…",
            ["Gấp 4", "Gấp 2", "Không đổi"],
            1,
            "Tỉ số chu kỳ bằng căn bậc hai của tỉ số chiều dài: √4 = 2.",
          ),
          q(
            "Công thức trên phù hợp nhất khi nào?",
            [
              "Góc lệch nhỏ, dây nhẹ không dãn",
              "Dây có thể dãn mạnh",
              "Mọi góc lệch đều chính xác như nhau",
            ],
            0,
            "Đây là mô hình gần đúng góc nhỏ; dây và quả nặng được lý tưởng hóa.",
          ),
        ],
        source: physics("16-4-the-simple-pendulum"),
        lab: labPhysics("pendulum"),
      },
      {
        id: "lo-xo",
        chapter: "Nhịp chuyển động",
        title: "Lò xo cứng hơn, nhịp nhanh hơn?",
        grade: 11,
        minutes: 6,
        scene: "spring",
        question: "Cùng một vật, lò xo nào dao động nhanh hơn?",
        goal: "Liên hệ độ cứng, khối lượng và chu kỳ dao động điều hòa.",
        paragraphs: [
          "Kéo một vật gắn với lò xo ngang ra khỏi vị trí cân bằng rồi thả. Trong giới hạn đàn hồi, lực lò xo có độ lớn tỉ lệ với độ biến dạng và hướng ngược chiều li độ: đó là lực kéo về.",
          "Với khối lượng không đổi, tăng độ cứng khiến chu kỳ giảm. Ở mô hình lý tưởng không ma sát, năng lượng chuyển qua lại giữa động năng và thế năng đàn hồi, còn cơ năng được bảo toàn. Biên độ không làm đổi chu kỳ trong mô hình Hooke tuyến tính.",
        ],
        formula: "F = −kx ; T = 2π√(m/k)",
        formulaNote:
          "k: N/m · m = 0,5 kg · biên độ A = 0,3 m. Bỏ qua khối lượng lò xo.",
        takeaway:
          "Độ cứng gấp bốn → chu kỳ giảm một nửa khi khối lượng giữ nguyên.",
        misconception:
          "Lò xo thực chỉ tuân theo Hooke trong giới hạn đàn hồi; không kéo dãn tùy ý.",
        action: "Thay độ cứng và quan sát vật đổi nhịp.",
        control: control("Độ cứng k", "N/m", 10, 80, 5, 20),
        task: "So sánh k = 20 và 80 N/m khi khối lượng giữ nguyên.",
        hotspots: [
          {
            label: "Lò xo",
            description: "Lực đàn hồi có xu hướng đưa vật về cân bằng.",
          },
          {
            label: "Vật chuyển động",
            description:
              "Vận tốc bằng 0 ở hai biên, đạt độ lớn cực đại khi qua cân bằng.",
          },
        ],
        quiz: [
          q(
            "Tăng k gấp 4, giữ m thì T…",
            ["Tăng 2 lần", "Giảm 2 lần", "Không đổi"],
            1,
            "T tỉ lệ nghịch với √k.",
          ),
          q(
            "Ở vị trí cân bằng, vật đang dao động có…",
            [
              "Động năng lớn nhất",
              "Thế năng đàn hồi lớn nhất",
              "Vận tốc luôn bằng 0",
            ],
            0,
            "Lấy mốc thế năng ở cân bằng, toàn bộ cơ năng lúc này là động năng.",
          ),
        ],
        source: physics(
          "16-3-simple-harmonic-motion-a-special-periodic-motion",
        ),
        lab: labPhysics("spring"),
      },
      {
        id: "mach-dien",
        chapter: "Điện & ánh sáng",
        title: "Dòng điện thay đổi ra sao?",
        grade: 11,
        minutes: 6,
        scene: "circuit",
        question: "Cùng một điện trở, tăng điện áp sẽ làm gì?",
        goal: "Dùng định luật Ohm để dự đoán cường độ dòng điện.",
        paragraphs: [
          "Nguồn điện duy trì hiệu điện thế giữa hai đầu điện trở. Khi mạch kín, điện trường làm các điện tích chuyển động có hướng. Cường độ dòng điện là lượng điện tích đi qua một tiết diện trong một đơn vị thời gian.",
          "Với điện trở thuần có nhiệt độ coi như không đổi, I = U/R. Mô hình dùng R = 10 Ω: tăng U từ 3 V lên 6 V làm dòng điện tăng từ 0,3 A lên 0,6 A. Chấm chuyển động chỉ minh họa dòng điện quy ước, không biểu diễn tốc độ thực của electron.",
        ],
        formula: "I = U/R ; P = UI = U²/R",
        formulaNote:
          "R = 10 Ω cố định · U: V · I: A · P: W. Nguồn lý tưởng, dây dẫn không có điện trở.",
        takeaway:
          "Tăng U hai lần → I tăng hai lần, công suất trên R tăng bốn lần.",
        misconception:
          "Định luật Ohm không áp dụng nguyên dạng cho mọi linh kiện và mọi nhiệt độ.",
        action: "Chạy mạch và thay hiệu điện thế; đọc dòng điện bên dưới.",
        control: control("Hiệu điện thế U", "V", 0, 12, 1, 6),
        task: "Đặt U = 3 V và 6 V. So sánh dòng điện và công suất.",
        hotspots: [
          {
            label: "Nguồn điện",
            description:
              "Duy trì hiệu điện thế; không tạo ra điện tích mới trong dây.",
          },
          {
            label: "Điện trở 10 Ω",
            description:
              "Chuyển điện năng thành nội năng. Công suất bằng U²/R.",
          },
        ],
        quiz: [
          q(
            "U = 6 V, R = 10 Ω thì I bằng…",
            ["60 A", "0,6 A", "1,67 A"],
            1,
            "I = 6/10 = 0,6 A.",
          ),
          q(
            "Tăng U gấp đôi, R không đổi, công suất…",
            ["Gấp đôi", "Giảm một nửa", "Gấp bốn"],
            2,
            "P = U²/R, nên công suất tỉ lệ với bình phương điện áp.",
          ),
        ],
        source: physics("20-2-ohms-law-resistance-and-simple-circuits"),
        lab: labPhysics("circuit"),
      },
      {
        id: "khuc-xa",
        chapter: "Điện & ánh sáng",
        title: "Ánh sáng đổi hướng ở mặt nước",
        grade: 11,
        minutes: 7,
        scene: "refraction",
        question: "Tia sáng vào nước lệch gần hay xa pháp tuyến?",
        goal: "Đọc góc tới và góc khúc xạ theo đúng mốc pháp tuyến.",
        paragraphs: [
          "Tại mặt phân cách hai môi trường trong suốt, ánh sáng có thể vừa phản xạ vừa truyền sang môi trường thứ hai. Tốc độ truyền khác nhau làm tia truyền đổi hướng khi tới xiên góc: hiện tượng khúc xạ.",
          "Trong mô hình không khí–nước, n₁ = 1 và n₂ = 1,33. Tia đi vào nước lệch về phía pháp tuyến nên r nhỏ hơn i. Cả hai góc đều đo với đường vuông góc mặt phân cách, không đo với mặt nước. Tần số ánh sáng giữ nguyên khi đổi môi trường.",
        ],
        formula: "n₁ sin i = n₂ sin r",
        formulaNote:
          "n là chiết suất, không có đơn vị. Góc hiển thị theo độ; tia có bề rộng chỉ để dễ nhìn.",
        takeaway:
          "Đi từ chiết suất nhỏ sang lớn: tia khúc xạ gần pháp tuyến hơn.",
        misconception:
          "Không khí đi vào nước không có phản xạ toàn phần. Trường hợp đó đòi hỏi tia đi từ n lớn sang n nhỏ.",
        action: "Thay góc tới và nhìn đường tia ở hai phía mặt nước.",
        control: control("Góc tới i", "°", 0, 75, 5, 40),
        task: "Đặt i = 0° rồi i = 60°. Khi nào tia không đổi hướng?",
        hotspots: [
          {
            label: "Pháp tuyến",
            description:
              "Đường vuông góc mặt phân cách tại điểm tới; mốc để đo i và r.",
          },
          {
            label: "Tia khúc xạ",
            description:
              "Tia truyền trong nước có góc r nhỏ hơn i khi tới xiên góc.",
          },
        ],
        quiz: [
          q(
            "Góc tới được đo với…",
            ["Mặt nước", "Pháp tuyến", "Trục ngang bất kỳ"],
            1,
            "Pháp tuyến vuông góc mặt phân cách tại điểm tới.",
          ),
          q(
            "Từ không khí vào nước, tia tới vuông góc thì…",
            ["Không đổi hướng", "Lệch 90°", "Phản xạ toàn phần"],
            0,
            "i = 0 nên sin r = 0, suy ra r = 0.",
          ),
        ],
        source: physics("25-3-the-law-of-refraction"),
        lab: labPhysics("refraction"),
      },
      {
        id: "song-co",
        chapter: "Sóng & chất khí",
        title: "Sóng đi, phần tử ở lại",
        grade: 11,
        minutes: 6,
        scene: "waves",
        question: "Một điểm trên dây có chạy theo ngọn sóng không?",
        goal: "Phân biệt truyền sóng và dao động của phần tử môi trường.",
        paragraphs: [
          "Một nhiễu loạn lan trên dây làm các điểm lân cận lần lượt dao động. Với sóng ngang, phương dao động vuông góc phương truyền sóng. Các phần tử môi trường chỉ dao động quanh vị trí cân bằng của chúng.",
          "Trong cùng môi trường với tốc độ truyền sóng coi như không đổi, tăng tần số làm bước sóng giảm. Mô hình tô đỏ một điểm để bạn theo dõi: điểm đó chuyển động lên xuống trong khi hình dạng sóng truyền sang phải. Năng lượng lan truyền mà không có sự vận chuyển khối vật chất theo sóng.",
        ],
        formula: "v = λf ; T = 1/f",
        formulaNote:
          "v = 2 m/s cố định · λ: m · f: Hz. Sóng điều hòa một chiều, bỏ qua suy giảm.",
        takeaway:
          "Tần số tăng hai lần → bước sóng giảm một nửa khi tốc độ không đổi.",
        misconception: "Đỉnh sóng không phải một hạt vật chất chạy dọc dây.",
        action: "Chạy sóng, theo dõi điểm đỏ và đổi tần số.",
        control: control("Tần số f", "Hz", 0.5, 3, 0.5, 1),
        task: "So sánh bước sóng ở 1 Hz và 2 Hz.",
        hotspots: [
          {
            label: "Điểm đánh dấu",
            description:
              "Dao động vuông góc hướng truyền, không chạy theo ngọn sóng.",
          },
          {
            label: "Bước sóng",
            description:
              "Khoảng cách giữa hai điểm gần nhau nhất dao động cùng pha, ví dụ hai đỉnh liên tiếp.",
          },
        ],
        quiz: [
          q(
            "Giữ v, tăng f gấp 2 thì λ…",
            ["Gấp 2", "Giảm một nửa", "Không đổi"],
            1,
            "λ = v/f.",
          ),
          q(
            "Điểm đỏ trên sóng ngang chuyển động…",
            [
              "Dọc dây cùng đỉnh sóng",
              "Lên xuống quanh cân bằng",
              "Luôn đứng yên",
            ],
            1,
            "Phương dao động của phần tử vuông góc phương truyền sóng.",
          ),
        ],
        source: physics("16-9-waves"),
        lab: labPhysics("waves"),
      },
      {
        id: "khi-li-tuong",
        chapter: "Sóng & chất khí",
        title: "Nén khí: điều gì tăng lên?",
        grade: 12,
        minutes: 6,
        scene: "gas",
        question: "Giảm thể tích còn một nửa ở cùng nhiệt độ thì sao?",
        goal: "Dự đoán áp suất của một lượng khí ở quá trình đẳng nhiệt.",
        paragraphs: [
          "Chất khí được mô tả bằng rất nhiều hạt chuyển động hỗn loạn. Va chạm của các hạt lên thành bình tạo nên áp suất. Trong quá trình đẳng nhiệt, giữ nguyên lượng khí và nhiệt độ, áp suất tăng khi thể tích giảm.",
          "Mô hình lấy trạng thái đầu p₁ = 100 kPa và V₁ = 4 L. Nén đến 2 L cho p₂ = 200 kPa. Các hạt hiển thị chỉ là đại diện, không theo đúng số lượng, kích thước hay tốc độ phân tử thực; không tăng tốc hạt khi chỉ nén đẳng nhiệt.",
        ],
        formula: "pV = hằng số (n, T không đổi)",
        formulaNote:
          "p: kPa · V: L. Khí lý tưởng, quá trình đủ chậm để trao đổi nhiệt với môi trường.",
        takeaway:
          "Thể tích giảm hai lần → áp suất tăng hai lần trong quá trình đẳng nhiệt.",
        misconception:
          "Nếu nén nhanh làm nhiệt độ tăng, không thể áp dụng pV không đổi ngay cho quá trình đó.",
        action: "Kéo thể tích để dịch pit-tông và đọc áp suất.",
        control: control("Thể tích V", "L", 1, 4, 0.5, 4),
        task: "Nén từ 4 L xuống 2 L; kiểm tra tích pV ở hai trạng thái.",
        hotspots: [
          {
            label: "Pit-tông",
            description: "Dịch chuyển để thay thể tích phần khí được nhốt.",
          },
          {
            label: "Các hạt khí",
            description:
              "Va chạm thành bình gây áp suất. Tốc độ nhiệt trung bình giữ nguyên khi T không đổi.",
          },
        ],
        quiz: [
          q(
            "Từ 4 L, 100 kPa xuống 2 L đẳng nhiệt thì p =…",
            ["50 kPa", "100 kPa", "200 kPa"],
            2,
            "p₂ = p₁V₁/V₂ = 200 kPa.",
          ),
          q(
            "Điều kiện của định luật Boyle là…",
            [
              "Lượng khí và nhiệt độ không đổi",
              "Áp suất không đổi",
              "Thể tích luôn không đổi",
            ],
            0,
            "Đẳng nhiệt nghĩa là nhiệt độ không đổi, đồng thời xét một lượng khí cố định.",
          ),
        ],
        source: physics("13-3-the-ideal-gas-law"),
        lab: labPhysics("gas"),
      },
    ],
  },
  {
    id: "chemistry",
    title: "Hóa học",
    subtitle: "Đọc dấu hiệu, hiểu bản chất",
    description:
      "Đi từ cấu tạo vi mô đến màu sắc và kết tủa trên bàn thực hành. Mỗi hiện tượng có một lời giải.",
    color: "#b74321",
    edition: "02",
    chapters: ["Thế giới vi mô", "Dấu hiệu phản ứng", "Trao đổi & chuyển hóa"],
    lessons: [
      {
        id: "nguyen-tu",
        chapter: "Thế giới vi mô",
        title: "Nguyên tử: nhỏ nhưng có cấu trúc",
        grade: 10,
        minutes: 7,
        scene: "atom",
        question: "Điều gì quyết định đó là nguyên tố nào?",
        goal: "Phân biệt proton, neutron và electron bằng điện tích và vị trí.",
        paragraphs: [
          "Nguyên tử gồm hạt nhân chứa proton mang điện dương và neutron không mang điện, cùng các electron mang điện âm ở vùng không gian xung quanh. Số proton Z xác định nguyên tố; nguyên tử trung hòa có số electron bằng Z.",
          "Các nguyên tử cùng Z nhưng khác số neutron là đồng vị. Mô hình cho đổi giữa carbon-12, nitrogen-14 và oxygen-16. Vòng electron là ký hiệu lớp electron để dễ đếm, không phải quỹ đạo tròn thực. Kích thước hạt nhân và electron đã được phóng đại rất nhiều để nhìn thấy.",
        ],
        formula: "Z = số proton ; A = số proton + số neutron",
        formulaNote:
          "C-12: 6p, 6n, 6e · N-14: 7p, 7n, 7e · O-16: 8p, 8n, 8e, đều là nguyên tử trung hòa.",
        takeaway:
          "Đổi số proton là đổi nguyên tố. Đổi neutron của cùng nguyên tố tạo đồng vị.",
        misconception:
          "Electron không phải viên bi chạy trên đường tròn xác định như hành tinh.",
        action: "Đổi Z để xem số hạt trong ba nguyên tử trung hòa.",
        control: control("Số proton Z", "", 6, 8, 1, 6),
        task: "Chọn Z = 8. Đếm electron và đối chiếu với oxygen trung hòa.",
        hotspots: [
          {
            label: "Hạt nhân",
            description:
              "Chứa proton và neutron; chiếm phần lớn khối lượng nguyên tử.",
          },
          {
            label: "Lớp electron",
            description:
              "Vòng chỉ là sơ đồ đếm electron, không phải quỹ đạo cơ học thực.",
          },
        ],
        quiz: [
          q(
            "Đại lượng xác định nguyên tố là…",
            ["Số neutron", "Số proton", "Kích thước mô hình"],
            1,
            "Mỗi nguyên tố có số proton Z riêng.",
          ),
          q(
            "Nguyên tử oxygen trung hòa Z = 8 có…",
            ["8 electron", "16 electron", "4 electron"],
            0,
            "Trung hòa điện: số electron bằng số proton.",
          ),
        ],
        source: chemistry("2-2-evolution-of-atomic-theory"),
        lab: { label: "Khám phá kho hóa chất", href: "/lab" },
      },
      {
        id: "phan-tu-nuoc",
        chapter: "Thế giới vi mô",
        title: "Vì sao phân tử nước có góc?",
        grade: 10,
        minutes: 6,
        scene: "water",
        question: "H₂O có phải ba nguyên tử nằm trên một đường thẳng?",
        goal: "Nhận biết hình học phân tử và tính phân cực của nước.",
        paragraphs: [
          "Trong một phân tử nước, oxygen liên kết với hai hydrogen. Hai cặp electron không liên kết trên oxygen góp phần làm phân tử có dạng gấp khúc; góc H–O–H gần 104,5°. Quả cầu và thanh nối trong hình là cách ký hiệu nguyên tử và liên kết.",
          "Oxygen hút electron liên kết mạnh hơn hydrogen, tạo đầu oxygen mang điện tích riêng phần âm và hai đầu hydrogen mang điện tích riêng phần dương. Hình dạng gấp khúc khiến các moment lưỡng cực không triệt tiêu, nên phân tử nước phân cực. Liên kết O–H trong phân tử khác với liên kết hydrogen giữa các phân tử.",
        ],
        formula: "H₂O · góc H–O–H ≈ 104,5°",
        formulaNote:
          "Quy ước màu: oxygen đỏ, hydrogen trắng. Kích thước quả cầu dùng để minh họa, không phải ranh giới cứng của nguyên tử.",
        takeaway:
          "Hình học gấp khúc và độ âm điện tạo nên tính phân cực của phân tử nước.",
        misconception:
          "Hydrogen trong một phân tử liên kết cộng hóa trị với oxygen, không phải liên kết hydrogen.",
        action:
          "Xoay mô hình hoặc tăng khoảng cách các phân tử để phân biệt từng liên kết.",
        control: control("Khoảng cách minh họa", "×", 1, 2, 0.1, 1),
        task: "Xoay để nhìn góc giữa hai liên kết O–H, rồi chọn oxygen.",
        hotspots: [
          {
            label: "Oxygen · O",
            description:
              "Đầu âm một phần δ−; có hai cặp electron không liên kết.",
          },
          {
            label: "Hydrogen · H",
            description:
              "Hai nguyên tử H tạo liên kết cộng hóa trị phân cực với O, mang δ+ một phần.",
          },
        ],
        quiz: [
          q(
            "Phân tử nước có dạng…",
            ["Thẳng", "Gấp khúc", "Tam giác đều"],
            1,
            "Góc H–O–H khoảng 104,5° nên phân tử gấp khúc.",
          ),
          q(
            "Vì sao nước phân cực?",
            [
              "Chỉ vì có màu đỏ trong mô hình",
              "Liên kết phân cực và hình dạng không triệt tiêu moment lưỡng cực",
              "Vì phân tử mang điện tích tổng âm",
            ],
            1,
            "H₂O trung hòa nhưng có phân bố điện tích không đều.",
          ),
        ],
        source: chemistry("7-6-molecular-structure-and-polarity"),
        lab: { label: "Xem các chất trong lab", href: "/lab" },
      },
      {
        id: "ket-tua-trang",
        chapter: "Dấu hiệu phản ứng",
        title: "Hai dung dịch trong, một chất rắn trắng",
        grade: 10,
        minutes: 7,
        scene: "silver",
        question: "Trộn hai dung dịch trong suốt có thể tạo chất rắn không?",
        goal: "Liên hệ kết tủa AgCl với sự kết hợp của ion trong dung dịch.",
        paragraphs: [
          "Dung dịch AgNO₃ chứa ion Ag⁺ và NO₃⁻; dung dịch NaCl chứa Na⁺ và Cl⁻. Khi gặp nhau với nồng độ thích hợp, Ag⁺ và Cl⁻ tạo bạc chloride ít tan. Những hạt rắn rất nhỏ phân tán làm dung dịch đục trắng rồi có thể lắng.",
          "Na⁺ và NO₃⁻ vẫn ở trong dung dịch và là ion khán giả trong phản ứng này. Phương trình ion rút gọn giúp tập trung vào sự biến đổi thật. Lượng kết tủa bị giới hạn bởi lượng ion phản ứng; hiệu ứng trong mô hình là định tính, không dùng để xác định khối lượng thật.",
        ],
        formula: "Ag⁺(aq) + Cl⁻(aq) → AgCl(s)↓",
        formulaNote:
          "AgNO₃ + NaCl → AgCl↓ + NaNO₃. Minh họa dung dịch nước; không tái hiện tác dụng ánh sáng lâu dài lên AgCl.",
        takeaway:
          "Chất rắn mới là AgCl, không phải mọi ion trong cốc đều biến thành kết tủa.",
        misconception:
          "Dung dịch không màu vẫn có các chất hòa tan. Màu trong không có nghĩa là nước tinh khiết.",
        action:
          "Quan sát phản ứng tự diễn tiến; kéo mức phản ứng trong Khám phá để xem một trạng thái cụ thể.",
        control: control("Mức diễn tiến minh họa", "%", 0, 100, 5, 0),
        task: "Dừng ở 50% và tìm hạt trắng. Đọc phương trình ion để nhận ra ion khán giả.",
        hotspots: [
          {
            label: "Dung dịch ban đầu",
            description: "Các ion hòa tan không nhìn được bằng mắt thường.",
          },
          {
            label: "AgCl · kết tủa trắng",
            description:
              "Chất rắn ít tan mới xuất hiện, có thể phân tán rồi lắng trong dung dịch.",
          },
        ],
        quiz: [
          q(
            "Chất rắn trắng tạo thành là…",
            ["NaNO₃", "AgCl", "NaCl luôn kết tủa"],
            1,
            "Ag⁺ kết hợp Cl⁻ tạo AgCl ít tan.",
          ),
          q(
            "Ion khán giả ở đây là…",
            ["Ag⁺ và Cl⁻", "Na⁺ và NO₃⁻", "Chỉ Ag⁺"],
            1,
            "Na⁺ và NO₃⁻ không đổi trước và sau phản ứng ion rút gọn.",
          ),
        ],
        source: chemistry(),
        lab: labChemistry("exp-agno3-nacl"),
        videoPair: ["agno3", "nacl"],
      },
      {
        id: "ket-tua-xanh",
        chapter: "Dấu hiệu phản ứng",
        title: "Màu xanh đến từ đâu?",
        grade: 10,
        minutes: 6,
        scene: "copper",
        question:
          "Màu dung dịch xanh và kết tủa xanh có cùng trạng thái không?",
        goal: "Phân biệt dung dịch CuSO₄ với kết tủa Cu(OH)₂.",
        paragraphs: [
          "Dung dịch đồng(II) sulfate có màu xanh do các dạng ion đồng(II) hydrat hóa. Khi thêm dung dịch NaOH với lượng thích hợp, Cu²⁺ kết hợp OH⁻ tạo đồng(II) hydroxide, một chất rắn màu xanh lam.",
          "Màu xanh của dung dịch ban đầu không tự nó chứng minh có kết tủa. Dấu hiệu quan trọng là chất rắn mới xuất hiện và làm hỗn hợp đục. Nếu đun nóng Cu(OH)₂ có thể phân hủy thành CuO đen và nước; bài này chỉ xét trộn ở nhiệt độ phòng, không có bước đun.",
        ],
        formula: "Cu²⁺(aq) + 2OH⁻(aq) → Cu(OH)₂(s)↓",
        formulaNote:
          "CuSO₄ + 2NaOH → Cu(OH)₂↓ + Na₂SO₄. Hiệu ứng định tính; không hiển thị cân bằng độ tan hay động học thực.",
        takeaway:
          "Kết tủa Cu(OH)₂ xanh lam là chất rắn khác với ion Cu²⁺ hòa tan.",
        misconception:
          "Đổi màu và tạo chất rắn là hai dấu hiệu khác nhau; cần quan sát cả trạng thái.",
        action:
          "Quan sát kết tủa xanh tự xuất hiện trong cốc; chọn cấu trúc để đọc giải thích.",
        control: control("Mức diễn tiến minh họa", "%", 0, 100, 5, 0),
        task: "So sánh cốc trước và sau khi trộn; ghi cả màu và trạng thái.",
        hotspots: [
          {
            label: "Ion Cu²⁺",
            description:
              "Ion đồng(II) hydrat hóa góp phần tạo màu xanh cho dung dịch ban đầu.",
          },
          {
            label: "Cu(OH)₂",
            description:
              "Kết tủa xanh lam tạo ra khi Cu²⁺ gặp đủ OH⁻ trong điều kiện của bài.",
          },
        ],
        quiz: [
          q(
            "Cu(OH)₂ mới tạo là…",
            ["Khí xanh", "Chất rắn xanh lam", "Dung dịch không màu"],
            1,
            "Cu(OH)₂ ít tan, xuất hiện dạng kết tủa xanh lam.",
          ),
          q(
            "Một Cu²⁺ cần bao nhiêu OH⁻?",
            ["1", "2", "4"],
            1,
            "Hai OH⁻ cân bằng điện tích +2 của Cu²⁺.",
          ),
        ],
        source: chemistry(),
        lab: labChemistry("exp-cuso4-naoh"),
        videoPair: ["cuso4", "naoh"],
      },
      {
        id: "trung-hoa",
        chapter: "Trao đổi & chuyển hóa",
        title: "Axit gặp bazơ: điều gì còn lại?",
        grade: 11,
        minutes: 7,
        scene: "neutralization",
        question:
          "Thêm bazơ vào axit thì pH có tăng đều theo đường thẳng không?",
        goal: "Giải thích phản ứng trung hòa axit mạnh–bazơ mạnh trong mô hình loãng.",
        paragraphs: [
          "Trong dung dịch loãng, HCl và NaOH phân li mạnh. Ion H₃O⁺ phản ứng với OH⁻ tạo nước, còn Na⁺ và Cl⁻ ở lại dung dịch. Khi lượng axit và bazơ vừa đủ, dung dịch chỉ chứa muối của axit mạnh và bazơ mạnh trong mô hình lý tưởng.",
          "Bài lấy 10 mL HCl 0,01 M và thêm NaOH 0,01 M ở 25°C. Điểm tương đương nằm tại 10 mL bazơ; pH xấp xỉ 7. Trước và sau điểm đó, lượng ion dư quyết định pH, nên pH không biến thiên tuyến tính theo thể tích. Màu trong cốc chỉ là thang pH minh họa, không phải màu tự nhiên của dung dịch.",
        ],
        formula: "H₃O⁺ + OH⁻ → 2H₂O",
        formulaNote:
          "HCl + NaOH → NaCl + H₂O. Dung dịch lý tưởng, bỏ qua hoạt độ, dùng Kᵥ = 10⁻¹⁴ ở 25°C.",
        takeaway:
          "Trung hòa phụ thuộc số mol; cùng thể tích chỉ vừa đủ khi cùng nồng độ mol.",
        misconception:
          "Không phải mọi phản ứng axit–bazơ đều có pH = 7 tại điểm tương đương.",
        action: "Thêm NaOH bằng thanh thể tích; tìm bước nhảy pH quanh 10 mL.",
        control: control("NaOH đã thêm", "mL", 0, 20, 0.5, 0),
        task: "Đọc pH tại 0 mL, 10 mL và 20 mL NaOH.",
        hotspots: [
          {
            label: "Axit ban đầu",
            description: "10 mL HCl 0,01 M, tương ứng 0,0001 mol HCl.",
          },
          {
            label: "Điểm tương đương",
            description:
              "10 mL NaOH 0,01 M cung cấp số mol OH⁻ bằng số mol axit ban đầu.",
          },
        ],
        quiz: [
          q(
            "Với dữ kiện của bài, điểm tương đương tại…",
            ["5 mL", "10 mL", "20 mL"],
            1,
            "Hai dung dịch cùng nồng độ 0,01 M nên cần cùng thể tích.",
          ),
          q(
            "Màu thang pH trong mô hình là…",
            [
              "Màu tự nhiên của HCl",
              "Mã màu minh họa pH",
              "Luôn là màu của mọi chất chỉ thị",
            ],
            1,
            "Mỗi chất chỉ thị thật có khoảng chuyển màu riêng; dung dịch không tự mang màu đó.",
          ),
        ],
        source: chemistry(),
        lab: {
          label: "Thử HCl và NaOH trong lab",
          href: "/lab?first=hcl&second=naoh",
        },
        videoPair: ["hcl", "naoh"],
      },
      {
        id: "sat-va-dong",
        chapter: "Trao đổi & chuyển hóa",
        title: "Lớp đồng mới trên thanh sắt",
        grade: 10,
        minutes: 7,
        scene: "redox",
        question: "Thanh sắt có thể tạo ra lớp phủ màu đỏ nâu không?",
        goal: "Theo dấu electron trong phản ứng thế giữa Fe và Cu²⁺.",
        paragraphs: [
          "Khi sắt tiếp xúc với dung dịch đồng(II) sulfate trong điều kiện phù hợp, sắt bị oxi hóa thành Fe²⁺ và Cu²⁺ bị khử thành đồng kim loại. Đồng có thể bám thành lớp đỏ nâu trên bề mặt sắt, đồng thời màu xanh dung dịch giảm khi Cu²⁺ bị tiêu thụ.",
          "Hai quá trình luôn diễn ra cùng nhau: Fe nhường hai electron, còn Cu²⁺ nhận hai electron. Sulfate là ion khán giả trong phương trình ion rút gọn. Tốc độ và hình dạng lớp bám thực phụ thuộc bề mặt, nồng độ và thời gian; hình trong sách là minh họa diễn tiến, không phải đồng hồ phản ứng.",
        ],
        formula: "Fe(s) + Cu²⁺(aq) → Fe²⁺(aq) + Cu(s)",
        formulaNote:
          "Fe + CuSO₄ → FeSO₄ + Cu. Sắt sạch, dung dịch nước, nhiệt độ phòng; mô hình định tính.",
        takeaway: "Fe bị oxi hóa, Cu²⁺ bị khử; đồng đỏ nâu là sản phẩm mới.",
        misconception:
          "Sắt không biến thành nguyên tố đồng. Ion đồng trong dung dịch nhận electron và trở thành Cu.",
        action:
          "Quan sát mô hình tự chạy, tìm lớp đồng trên thanh và so sánh màu dung dịch.",
        control: control("Mức diễn tiến minh họa", "%", 0, 100, 5, 0),
        task: "Viết riêng quá trình nhường và nhận electron rồi đối chiếu số electron.",
        hotspots: [
          {
            label: "Thanh sắt · Fe",
            description: "Fe → Fe²⁺ + 2e⁻: sắt nhường electron, bị oxi hóa.",
          },
          {
            label: "Đồng mới · Cu",
            description: "Cu²⁺ + 2e⁻ → Cu: ion đồng nhận electron, bị khử.",
          },
        ],
        quiz: [
          q(
            "Chất nhường electron là…",
            ["Fe", "Cu²⁺", "SO₄²⁻"],
            0,
            "Fe → Fe²⁺ + 2e⁻.",
          ),
          q(
            "Lớp đồng đỏ nâu đến từ…",
            [
              "Sắt biến thành đồng",
              "Cu²⁺ trong dung dịch nhận electron",
              "Sulfate chuyển thành đồng",
            ],
            1,
            "Số nguyên tử từng nguyên tố được bảo toàn; Cu²⁺ bị khử thành Cu.",
          ),
        ],
        source: chemistry(),
        lab: labChemistry("exp-fe-cuso4"),
        videoPair: ["fe", "cuso4"],
      },
    ],
  },
  {
    id: "biology",
    title: "Sinh học",
    subtitle: "Đi vào thế giới sống",
    description:
      "Một chuyến đi từ tế bào đến cơ thể. Xoay mô hình, tìm cấu trúc và nối chúng với chức năng.",
    color: "#107b56",
    edition: "03",
    chapters: ["Bên trong tế bào", "Sự sống vận hành", "Cơ thể kết nối"],
    lessons: [
      {
        id: "te-bao-thuc-vat",
        chapter: "Bên trong tế bào",
        title: "Một tế bào, nhiều công việc",
        grade: 10,
        minutes: 8,
        scene: "plant",
        model: "/models/plant-cell-v2.glb",
        question: "Vì sao tế bào lá vừa có lục lạp vừa có ti thể?",
        goal: "Nối cấu trúc tế bào thực vật với chức năng của các bào quan.",
        paragraphs: [
          "Tế bào thực vật là tế bào nhân thực: DNA chủ yếu nằm trong nhân có màng bao. Màng sinh chất điều hòa trao đổi; thành tế bào chứa cellulose góp phần nâng đỡ. Không bào trung tâm lớn dự trữ chất và tham gia tạo sức trương.",
          "Lục lạp ở các tế bào quang hợp thu nhận năng lượng ánh sáng để tổng hợp chất hữu cơ. Ti thể tham gia hô hấp tế bào tạo ATP cho hoạt động sống. Hai bào quan có chức năng khác nhau và cùng có thể tồn tại trong một tế bào lá; nhiều tế bào rễ không có lục lạp.",
        ],
        formula: "Cấu trúc → chức năng → hoạt động sống",
        formulaNote:
          "Mô hình cắt mở, màu quy ước và kích thước bào quan phục vụ quan sát; không phải ảnh hiển vi theo đúng tỉ lệ.",
        takeaway:
          "Thành tế bào, lục lạp và không bào lớn giúp nhận ra một tế bào thực vật điển hình.",
        misconception:
          "Thực vật vẫn hô hấp cả ngày lẫn đêm; quang hợp không thay thế hô hấp.",
        action: "Kéo một ngón hoặc chuột để xoay; chọn tên cấu trúc bên dưới.",
        control: control("Độ phóng đại", "×", 0.8, 1.5, 0.1, 1),
        task: "Tìm lục lạp và phân biệt chức năng với ti thể.",
        hotspots: [
          {
            label: "Lục lạp",
            description:
              "Quang hợp: chuyển năng lượng ánh sáng thành năng lượng hóa học trong chất hữu cơ.",
          },
          {
            label: "Nhân tế bào",
            description:
              "Chứa phần lớn DNA, tham gia điều hòa hoạt động tế bào.",
          },
          {
            label: "Không bào",
            description:
              "Chứa dịch bào, dự trữ và góp phần duy trì sức trương.",
          },
        ],
        quiz: [
          q(
            "Lục lạp có vai trò chính là…",
            ["Quang hợp", "Bơm máu", "Thay thế toàn bộ ti thể"],
            0,
            "Lục lạp là bào quan quang hợp ở tế bào thực vật quang hợp.",
          ),
          q(
            "Tế bào thực vật có hô hấp không?",
            ["Chỉ ban đêm", "Có, cả ngày lẫn đêm", "Không"],
            1,
            "Hô hấp cung cấp ATP; thực vật cần quá trình này cả khi có ánh sáng.",
          ),
        ],
        source: biology("4-3-eukaryotic-cells"),
        lab: { label: "Khám phá đầy đủ tế bào", href: "/biology" },
      },
      {
        id: "te-bao-dong-vat",
        chapter: "Bên trong tế bào",
        title: "Tế bào động vật khác ở đâu?",
        grade: 10,
        minutes: 7,
        scene: "animal",
        model: "/models/animal-cell-v2.glb",
        question: "Thiếu thành cellulose thì tế bào có còn màng không?",
        goal: "So sánh tế bào động vật và thực vật bằng đặc điểm cấu trúc.",
        paragraphs: [
          "Tế bào động vật điển hình có màng sinh chất, tế bào chất, nhân và nhiều bào quan có màng. Ti thể tạo phần lớn ATP trong hô hấp hiếu khí; ribosome tổng hợp protein. Tế bào không có thành cellulose bao ngoài như tế bào thực vật.",
          "Lưới nội chất và bộ máy Golgi phối hợp tổng hợp, biến đổi và vận chuyển nhiều sản phẩm. Không phải mọi tế bào động vật có hình cầu hay đủ mọi bào quan: hồng cầu trưởng thành ở người là ví dụ chuyên hóa mất nhân. Mô hình ở đây là tế bào nhân thực động vật tổng quát.",
        ],
        formula: "Màng sinh chất ≠ thành tế bào",
        formulaNote:
          "Mô hình tổng quát, cắt mở và tô màu quy ước. Phóng đại chỉ đổi cách nhìn, không thay đổi kích thước sinh học thật.",
        takeaway:
          "Cả tế bào động vật và thực vật đều có màng sinh chất; thành cellulose không phải đặc điểm của tế bào động vật.",
        misconception:
          "Không có thành tế bào không có nghĩa là không có lớp ranh giới chọn lọc với môi trường.",
        action: "Xoay và phóng đại mô hình; chọn cấu trúc để đọc chức năng.",
        control: control("Độ phóng đại", "×", 0.8, 1.5, 0.1, 1),
        task: "Chọn nhân, màng và ti thể. Tìm đặc điểm chung với tế bào thực vật.",
        hotspots: [
          {
            label: "Màng sinh chất",
            description:
              "Ranh giới có tính thấm chọn lọc, tham gia trao đổi và nhận tín hiệu.",
          },
          {
            label: "Ti thể",
            description:
              "Bào quan quan trọng của hô hấp hiếu khí, tạo nhiều ATP.",
          },
          {
            label: "Bộ máy Golgi",
            description:
              "Biến đổi, phân loại và đóng gói nhiều protein, lipid để vận chuyển.",
          },
        ],
        quiz: [
          q(
            "Cấu trúc có ở cả hai loại tế bào điển hình là…",
            ["Thành cellulose", "Lục lạp", "Màng sinh chất"],
            2,
            "Màng sinh chất hiện diện ở tế bào động vật và thực vật.",
          ),
          q(
            "Mô hình này mô tả…",
            [
              "Mọi tế bào động vật đều giống hệt",
              "Một tế bào tổng quát, có ngoại lệ chuyên hóa",
              "Một vi khuẩn",
            ],
            1,
            "Tế bào chuyên hóa có cấu trúc khác nhau, ví dụ hồng cầu trưởng thành ở người mất nhân.",
          ),
        ],
        source: biology("4-3-eukaryotic-cells"),
        lab: { label: "So sánh các loại tế bào", href: "/biology" },
      },
      {
        id: "tham-thau",
        chapter: "Sự sống vận hành",
        title: "Nước đi qua màng theo hướng nào?",
        grade: 10,
        minutes: 7,
        scene: "osmosis",
        question: "Ngăn nào sẽ nhận nước qua màng chọn lọc?",
        goal: "Dự đoán chiều thẩm thấu khi chất tan không đi qua màng.",
        paragraphs: [
          "Thẩm thấu là sự di chuyển thuần của nước qua màng có tính thấm chọn lọc. Ở điều kiện áp suất như nhau, nước có xu hướng đi từ phía ít chất tan hiệu dụng hơn sang phía nhiều chất tan hiệu dụng hơn, nếu chất tan đó không xuyên qua màng.",
          "Mô hình giữ phía trái ở 1 đơn vị nồng độ và cho thay nồng độ phía phải. Mũi tên mô tả chiều dòng nước thuần ban đầu, không nói rằng mọi phân tử nước chỉ chuyển một chiều. Khi cân bằng, phân tử vẫn chuyển động; chênh lệch áp suất có thể cân bằng chênh lệch thế nước.",
        ],
        formula: "Nước: phía nhược trương → phía ưu trương",
        formulaNote:
          "Cùng nhiệt độ, áp suất ban đầu bằng nhau; chất tan không qua màng. Nồng độ dùng đơn vị tương đối, không dùng chẩn đoán y học.",
        takeaway:
          "Cần biết tính thấm của màng và chất tan để dự đoán dòng nước thuần.",
        misconception:
          "Ở trạng thái cân bằng, chuyển động phân tử không dừng; chỉ không còn dòng thuần.",
        action: "Đổi nồng độ phía phải và nhìn hướng mũi tên nước.",
        control: control("Nồng độ phía phải", "đv", 0.5, 2, 0.5, 2),
        task: "Đặt bên phải lần lượt 0,5; 1; 2. Khi nào không có dòng thuần ban đầu?",
        hotspots: [
          {
            label: "Màng chọn lọc",
            description: "Trong bài, nước đi qua nhưng chất tan được giữ lại.",
          },
          {
            label: "Dòng nước thuần",
            description:
              "Chênh lệch giữa hai dòng ngược chiều; tại cân bằng, dòng thuần bằng 0.",
          },
        ],
        quiz: [
          q(
            "Cùng áp suất, nước thuần hướng tới phía…",
            [
              "Nhiều chất tan không qua màng hơn",
              "Luôn bên trái",
              "Ít chất tan hơn",
            ],
            0,
            "Nước có xu hướng đi về phía ưu trương trong điều kiện đã nêu.",
          ),
          q(
            "Cân bằng thẩm thấu nghĩa là…",
            [
              "Mọi phân tử đứng yên",
              "Không có dòng nước thuần",
              "Màng biến mất",
            ],
            1,
            "Phân tử vẫn trao đổi hai chiều, nhưng hai dòng cân bằng nhau.",
          ),
        ],
        source: biology("5-2-passive-transport"),
        lab: { label: "Quan sát cấu trúc màng", href: "/biology" },
      },
      {
        id: "quang-hop",
        chapter: "Sự sống vận hành",
        title: "Ánh sáng thành năng lượng hóa học",
        grade: 11,
        minutes: 8,
        scene: "photosynthesis",
        model: "/models/plant-cell-v2.glb",
        question: "Khối lượng khô của cây đến chủ yếu từ đâu?",
        goal: "Theo dấu carbon và phân biệt chuyển hóa năng lượng với tạo ra năng lượng.",
        paragraphs: [
          "Ở thực vật, quang hợp sử dụng năng lượng ánh sáng để tổng hợp chất hữu cơ từ CO₂ và nước. Lục lạp là nơi diễn ra quá trình này. Carbon trong chất hữu cơ đến từ CO₂; oxygen được giải phóng trong quang hợp có nguồn gốc từ nước.",
          "Pha phụ thuộc ánh sáng tạo ATP và NADPH, còn chu trình Calvin sử dụng chúng để cố định carbon. Phương trình tổng quát là cách tóm tắt nhiều bước, không phải một va chạm đơn giản. Bật ánh sáng trong mô hình chỉ đánh dấu điều kiện cần; không mô phỏng tốc độ thật hay mọi yếu tố giới hạn như CO₂ và nhiệt độ.",
        ],
        formula: "6CO₂ + 6H₂O → C₆H₁₂O₆ + 6O₂ (ánh sáng)",
        formulaNote:
          "Phương trình tổng quát giản lược. Sản phẩm trực tiếp của chu trình Calvin là đường 3 carbon, sau đó dùng tổng hợp các chất hữu cơ.",
        takeaway:
          "Quang hợp chuyển năng lượng ánh sáng thành năng lượng hóa học; carbon hữu cơ đến từ CO₂.",
        misconception:
          "Khoáng từ đất rất cần thiết nhưng không cung cấp phần lớn carbon trong sinh khối cây.",
        action: "Đổi mức ánh sáng minh họa và chọn lục lạp để đọc vai trò.",
        control: control("Ánh sáng minh họa", "%", 0, 100, 10, 70),
        task: "Tắt ánh sáng rồi bật lại. Phân biệt điều kiện quang hợp với tốc độ quang hợp thật.",
        hotspots: [
          {
            label: "Lục lạp",
            description:
              "Chứa hệ thống màng thylakoid cho phản ứng ánh sáng và chất nền cho chu trình Calvin.",
          },
          {
            label: "Carbon từ CO₂",
            description:
              "Carbon được cố định rồi dùng tổng hợp carbohydrate và nhiều chất hữu cơ khác.",
          },
        ],
        quiz: [
          q(
            "Carbon trong đường của cây chủ yếu đến từ…",
            ["CO₂", "Hạt đất", "O₂"],
            0,
            "Quang hợp cố định carbon từ CO₂.",
          ),
          q(
            "O₂ giải phóng trong quang hợp có nguồn gốc từ…",
            ["Nước", "Glucose", "Nitrogen"],
            0,
            "Quá trình quang phân li nước giải phóng oxygen.",
          ),
        ],
        source: biology("8-1-overview-of-photosynthesis"),
        lab: { label: "Tìm lục lạp trong tế bào", href: "/biology" },
      },
      {
        id: "trai-tim",
        chapter: "Cơ thể kết nối",
        title: "Hai vòng tuần hoàn, một nhịp tim",
        grade: 11,
        minutes: 8,
        scene: "heart",
        model: "/models/heart.glb",
        question:
          "Máu đến phổi và đi nuôi cơ thể có cùng xuất phát điểm không?",
        goal: "Theo đường máu qua hai nửa tim và giải thích vai trò của van.",
        paragraphs: [
          "Tim người có hai tâm nhĩ và hai tâm thất. Máu nghèo oxygen từ cơ thể về tâm nhĩ phải, xuống tâm thất phải rồi theo động mạch phổi tới phổi. Máu giàu oxygen từ phổi theo tĩnh mạch phổi về tâm nhĩ trái, xuống tâm thất trái rồi vào động mạch chủ.",
          "Van tim mở và đóng theo chênh lệch áp suất, giúp duy trì dòng một chiều. Thành tâm thất trái dày hơn vì phải tạo áp lực cho vòng tuần hoàn hệ thống. Nhịp co giãn của mô hình chỉ là minh họa đồng bộ toàn khối, không mô tả chính xác từng pha cơ học hay dùng để chẩn đoán.",
        ],
        formula: "Tim phải → phổi → tim trái → cơ thể → tim phải",
        formulaNote:
          "Hướng trái/phải là theo cơ thể người có tim. Màu đỏ/xanh nếu dùng là mã hóa mức oxygen, máu người không có màu xanh.",
        takeaway:
          "Động mạch đưa máu rời tim; tĩnh mạch đưa máu về tim, không phân loại chỉ bằng lượng oxygen.",
        misconception:
          "Động mạch phổi mang máu nghèo oxygen, tĩnh mạch phổi mang máu giàu oxygen.",
        action: "Xoay tim, thay nhịp minh họa và chọn đường tuần hoàn.",
        control: control("Nhịp minh họa", "lần/phút", 50, 110, 10, 70),
        task: "Nói lại đường đi của máu từ tâm thất phải đến tâm nhĩ trái.",
        hotspots: [
          {
            label: "Vòng tuần hoàn phổi",
            description:
              "Tâm thất phải → động mạch phổi → phổi → tĩnh mạch phổi → tâm nhĩ trái.",
          },
          {
            label: "Vòng tuần hoàn hệ thống",
            description:
              "Tâm thất trái → động mạch chủ → các mô → tĩnh mạch chủ → tâm nhĩ phải.",
          },
        ],
        quiz: [
          q(
            "Máu từ tâm thất phải được bơm tới…",
            ["Phổi", "Động mạch chủ", "Dạ dày trực tiếp"],
            0,
            "Tâm thất phải bơm vào động mạch phổi.",
          ),
          q(
            "Động mạch được định nghĩa là mạch…",
            [
              "Luôn mang máu giàu oxygen",
              "Mang máu rời tim",
              "Luôn có màu đỏ trong cơ thể",
            ],
            1,
            "Hướng dòng máu so với tim là tiêu chí phân loại.",
          ),
        ],
        source: biology("40-3-mammalian-heart-and-blood-vessels"),
        lab: {
          label: "Khám phá tim và hệ cơ quan",
          href: "/biology?mode=organs&organ=heart",
        },
      },
      {
        id: "hoi-tho",
        chapter: "Cơ thể kết nối",
        title: "Một hơi thở đi đến đâu?",
        grade: 11,
        minutes: 7,
        scene: "lungs",
        model: "/models/lungs.glb",
        question: "Không khí đi vào phổi đã có nghĩa là oxygen vào máu chưa?",
        goal: "Phân biệt thông khí và trao đổi khí tại phế nang.",
        paragraphs: [
          "Không khí đi qua đường dẫn khí đến phế nang. Khi hít vào, cơ hoành co làm tăng thể tích lồng ngực, giảm áp suất trong phổi so với ngoài và khí đi vào. Thở ra lúc nghỉ chủ yếu do cơ hít vào giãn và tính đàn hồi của phổi–lồng ngực.",
          "Tại màng phế nang–mao mạch mỏng, O₂ khuếch tán từ phế nang vào máu theo chênh lệch áp suất riêng phần; CO₂ đi theo chiều ngược lại. Thông khí đưa khí đến bề mặt trao đổi, còn khuếch tán đưa các khí qua màng. Mô hình co giãn phổi là định tính, không mô tả dung tích thật.",
        ],
        formula: "Phế nang ⇄ mao mạch: khuếch tán O₂ và CO₂",
        formulaNote:
          "Nhịp chỉ điều khiển hoạt ảnh. Không dùng mô hình để suy ra thông số sức khỏe hay cơ học hô hấp cá nhân.",
        takeaway:
          "Thông khí và trao đổi khí là hai quá trình liên quan nhưng khác nhau.",
        misconception:
          "Phổi không tự co cơ như tim; hoạt động cơ hô hấp làm đổi thể tích lồng ngực.",
        action: "Nhịp thở tự chạy; xoay để thấy khí quản và hai phổi.",
        control: control("Nhịp minh họa", "lần/phút", 10, 24, 2, 14),
        task: "Nêu một khác biệt giữa không khí đi trong khí quản và O₂ đi qua màng phế nang.",
        hotspots: [
          {
            label: "Đường dẫn khí",
            description:
              "Khí quản phân thành phế quản, tiếp tục chia nhánh tới vùng trao đổi khí.",
          },
          {
            label: "Trao đổi tại phế nang",
            description:
              "O₂ và CO₂ khuếch tán theo chênh lệch áp suất riêng phần qua màng mỏng.",
          },
        ],
        quiz: [
          q(
            "O₂ từ phế nang vào máu nhờ…",
            ["Khuếch tán", "Van tim kéo khí", "Tế bào đất vận chuyển"],
            0,
            "Chênh lệch áp suất riêng phần dẫn đến khuếch tán qua màng.",
          ),
          q(
            "Khi hít vào bình thường, cơ hoành…",
            [
              "Co, góp phần tăng thể tích lồng ngực",
              "Biến mất",
              "Luôn đẩy máu vào tim",
            ],
            0,
            "Cơ hoành co làm tăng thể tích, giúp giảm áp suất trong phổi.",
          ),
        ],
        source: biology("39-1-systems-of-gas-exchange"),
        lab: {
          label: "Xem mô hình cơ quan",
          href: "/biology?mode=organs&organ=lungs",
        },
      },
    ],
  },
];

export const getScienceBook = (id: string) =>
  SCIENCE_BOOKS.find((book) => book.id === id);
export const getBookLesson = (book: ScienceBook, id?: string) =>
  book.lessons.find((lesson) => lesson.id === id) || book.lessons[0];
export function normalizeBookSearch(value: string) {
  return value
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/đ/g, "d")
    .replace(/Đ/g, "D")
    .toLocaleLowerCase("vi");
}
