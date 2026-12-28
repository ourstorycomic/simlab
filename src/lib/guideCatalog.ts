import type { TourStep } from "@/components/Tour";
import { PHYSICS_2D_LESSONS } from "./physics2dCatalog";

export interface WorkspaceGuideDefinition {
  id: string;
  steps: TourStep[];
  readyTarget?: string;
  auto?: boolean;
}
type Step = [
  target: string,
  title: string,
  description: string,
  illustration?: TourStep["illustration"],
];
const define = (
  id: string,
  entries: Step[],
  readyTarget?: string,
): WorkspaceGuideDefinition => ({
  id,
  readyTarget,
  steps: entries.map(([target, title, description, illustration]) => ({
    target,
    title,
    description,
    illustration,
  })),
});

export const guides = {
  popupBook: {
    ...define("books-popup-reader", [
      [".popup-desk", "Mở cuốn sách", "Bấm Mở cuốn sách. Trang chữ nằm bên trái, mô hình dựng lên từ trang giấy bên phải. Đọc gần giúp phóng lớn phần chữ.", "observe"],
      [".popup-turn-controls", "Lật từng trang giấy", "Dùng Trang trước, Lật trang hoặc phím mũi tên. Mỗi bài có các trang đặt câu hỏi, lý giải, quan sát và tự kiểm tra.", "choose"],
      [".popup-tools", "Thử ngay trên trang sách", "Chạy mô hình và đổi thông số. Kéo ngang mô hình để xoay; chọn tên cấu trúc để đọc chức năng. Có thể chuyển sang Đọc phẳng khi cần.", "observe"],
    ]), auto: false,
  },
  books: {
    ...define("books-library", [
      [".books-shelf", "Chọn cuốn sách đầu tiên", "Mỗi cuốn có 6 bài mở đầu với mô hình, giải thích và câu hỏi. Bấm Mở sách để đọc; không cần đăng nhập.", "choose"],
      [".book-search", "Tìm thẳng điều muốn học", "Tìm tên bài, hiện tượng hoặc công thức ở cả ba môn. Tiến độ và ghi chú được lưu trong trình duyệt này, riêng theo tài khoản.", "record"],
    ]),
    auto: false,
  },
  bookReader: {
    ...define("books-reader", [
      [".book-lesson-toolbar", "Đọc theo câu hỏi của bạn", "Mục lục nằm bên trái trên máy tính. Trên điện thoại, bấm Mục lục để chọn bài. Dùng Bài trước và Bài tiếp theo ở cuối màn hình để chuyển trang.", "choose"],
      [".book-model-panel", "Thay đổi và quan sát", "Bấm Chạy mô hình, kéo thanh thông số và chọn tên cấu trúc. Dùng chuột hoặc cảm ứng để xoay, thu phóng. Có thể đổi sang Hình 2D khi thiết bị chưa mở được 3D.", "observe"],
      [".book-reader-pagination", "Kiểm tra và lưu lại", "Cuộn xuống dưới bài để tự kiểm tra, ghi chú và mở lab. Khi trả lời đúng hai câu, bấm Hoàn thành bài. Tiến độ lưu trên trình duyệt này.", "record"],
    ]),
    auto: false,
  },
  start: {
    ...define("start", [
      [".start-subjects", "Chọn bài đầu tiên", "Mỗi thẻ có hình mô hình, mục tiêu và nút mở bài. Chọn một môn; dụng cụ của bài mẫu được chuẩn bị sẵn.", "choose"],
      [".start-classroom", "Vào lớp để dạy và học", "Học sinh đăng nhập để nhập mã lớp và nhận bài. Giáo viên đăng nhập để tạo lớp, giao bài và đọc kết quả.", "record"],
    ]),
    auto: false,
  },
  home: define("home", [
    [
      "#phong-thuc-hanh",
      "Chọn phòng thực hành",
      "Chọn Hóa học, Vật lý hoặc Sinh học để mở mô hình và bài thực hành của môn đó.",
    ],
    [
      "#cach-dieu-khien",
      "Chọn cách điều khiển",
      "Xem minh họa cho chuột, ký hiệu tay và điện thoại. Có thể bắt đầu bằng chuột ngay, không cần bật camera.",
      "observe",
    ],
    [
      "#lop-hoc",
      "Dạy và học theo lớp",
      "Giáo viên tạo lớp và giao bài; học sinh tham gia bằng mã lớp để nhận bài và theo dõi kết quả.",
      "record",
    ],
  ]),
  chemistry: define(
    "chemistry",
    [
      [
        ".chemistry-next-action",
        "Theo dõi bước đang làm",
        "Thanh này cho biết bước tiếp theo. Nếu chưa biết chọn chất nào, nhấp một bài mẫu có hình minh họa ở bàn thực hành bên dưới.",
      ],
      [
        "#tour-chemical-selector",
        "Tự chọn hóa chất khi đã làm quen",
        "Nhấp một lọ, rồi nhấp lọ thứ hai. Mô phỏng tự chạy sau khi hai chất được thêm vào. Dùng nhóm hoặc ô tìm kiếm để tìm nhanh.",
        "observe",
      ],
      [
        ".app-contextbar",
        "Thử lại và xem kết quả",
        "Bấm Xem kết quả khi mô phỏng hoàn tất. Bạn có thể đọc phương trình, xem nguồn video phù hợp hoặc dọn bàn để thử cặp chất khác.",
        "record",
      ],
    ],
    "#tour-beaker-area",
  ),
  physics: define("physics-catalog", [
    [
      ".physics-catalog-results",
      "Chọn bài đầu tiên",
      "Nếu mới sử dụng, bấm Mở bài này trong gợi ý Con lắc đơn. Các bài khác có hình minh họa để bạn nhận biết dụng cụ trước khi mở.",
    ],
    [
      ".physics-catalog-groups",
      "Chọn nhóm nội dung",
      "Lọc Cơ học, Điện học, Quang học và các nhóm còn lại. Chọn một bài có hình minh họa để mở bàn thực hành.",
      "observe",
    ],
  ]),
  "biology-cell": define(
    "biology-cell",
    [
      [
        "#tour-bio-tabs",
        "Ba không gian Sinh học",
        "Chuyển giữa tế bào, giải phẫu toàn thân và cơ quan. Mỗi không gian có danh mục và chú giải riêng.",
      ],
      [
        "#cell-specimen-navigation",
        "Chọn mẫu quan sát",
        "Chọn một trong các mẫu ở danh mục. Trên màn hình nhỏ, vuốt ngang danh mục để xem các mẫu còn lại.",
      ],
      [
        ".cell-specimen-workspace",
        "Chọn và tìm hiểu bào quan",
        "Kéo mô hình để xoay, cuộn hoặc chụm ngón để thu phóng. Chọn điểm ghim hoặc tên bào quan để làm sáng và đọc giải thích; dùng Chi tiết cấu trúc trên điện thoại.",
        "observe",
      ],
    ],
    ".cell-specimen-workspace canvas",
  ),
  "biology-human": define(
    "biology-human",
    [
      [
        ".atlas-workspace-toolbar",
        "Danh mục và thông tin",
        "Hai bảng mở sẵn trên máy tính. Trên điện thoại, dùng Danh mục cơ thể hoặc Thông tin cấu trúc để mở bảng; bấm lại hoặc chọn Đóng để trở về mô hình.",
      ],
      [
        ".atlas-viewport",
        "Khảo sát cấu trúc cơ thể",
        "Nhấp vào một phần cơ thể để làm sáng và xem tên. Trong danh mục, bật hoặc ẩn từng hệ; Xem riêng giúp tập trung vào một hệ.",
        "observe",
      ],
      [
        ".atlas-navigation-dock",
        "Góc nhìn và phân tách",
        "Chọn mặt trước, sau, bên hoặc phối cảnh. Với camera tay, giơ ngón cái trên cơ thể để phóng gần, ngón út để thu xa. Giữ ngón trỏ trên thanh Phân tách khoảng nửa giây rồi kéo trái/phải; gập ngón để thả. Thu về khôi phục vị trí ban đầu.",
        "record",
      ],
    ],
    ".atlas-canvas canvas",
  ),
  "biology-organs": define(
    "biology-organs",
    [
      [
        ".organ-catalog",
        "Chọn cơ quan theo nhóm",
        "Chọn cơ quan trong nhóm tuần hoàn, tiêu hóa, tiết niệu hoặc thần kinh và giác quan. Trên điện thoại, vuốt ngang để xem đủ danh mục.",
      ],
      [
        ".organ-model-area",
        "Khám phá trên mô hình",
        "Kéo để xoay, cuộn hoặc chụm hai ngón để thu phóng. Nhấp điểm đánh dấu để làm sáng cấu trúc và hiện phần giải thích.",
        "observe",
      ],
      [
        ".organ-study-workspace",
        "Tra cứu và điều chỉnh",
        "Danh sách cấu trúc và thông tin cơ quan nằm bên phải, hoặc phía dưới mô hình trên điện thoại. Thanh dưới mô hình có nút căn giữa, tự xoay, cắt lớp và khung dây.",
        "record",
      ],
    ],
    ".organ-model-area canvas",
  ),
  studio: define("studio-catalog", [
    [
      ".studio-subject-switch",
      "Chọn môn thực hành",
      "Chọn Hóa học, Vật lý hoặc Sinh học. Danh sách bên dưới sẽ đổi theo môn.",
    ],
    [
      ".studio-category-filter",
      "Lọc bài thí nghiệm",
      "Dùng nhóm bài và ô tìm kiếm để thu hẹp danh sách. Mỗi thẻ có hình minh họa và mục tiêu của bài.",
    ],
    [
      ".studio-catalog-grid",
      "Mở bàn thực hành",
      "Chọn một thẻ để vào không gian 3D. Khi muốn đổi bài, chọn Đổi thí nghiệm trên thanh đầu trang.",
      "observe",
    ],
  ]),
  "studio-chemistry": define(
    "studio-chemistry",
    [
      [
        ".studio-active-workspace",
        "Bàn thí nghiệm Hóa học",
        "Chọn hóa chất, rót vào cốc rồi thêm chất tiếp theo để khảo sát phản ứng. Dùng các góc nhìn của phòng để quan sát; các nút trên bàn giúp thử lại.",
        "observe",
      ],
      [
        ".studio-header-actions",
        "Chuột, ký hiệu tay và điện thoại",
        "Kéo bình để di chuyển; Shift + kéo nhấc/hạ, Alt + kéo nghiêng. Có các nút và phím điều khiển ngay dưới vùng 3D. Ký hiệu tay dùng phát lệnh; điện thoại có thể ghép nối thêm.",
        "phone",
      ],
      [
        ".studio-active-workspace",
        "Đọc kết quả thực hành",
        "Mở Dụng cụ & hướng dẫn để xem cách làm, hóa chất và kết quả. Chọn cấu trúc hoặc dụng cụ trên bàn để tìm hiểu thêm.",
        "record",
      ],
    ],
    ".studio-active-workspace canvas",
  ),
  "studio-physics": define(
    "studio-physics",
    [
      [
        ".studio-active-workspace",
        "Thiết lập thí nghiệm Vật lý",
        "Thay thông số của bài rồi chạy mô hình. Quan sát các số đo và đồ thị khi thay điều kiện thực nghiệm.",
        "observe",
      ],
      [
        ".studio-header-actions",
        "Điều khiển thuận tiện",
        "Bắt đầu bằng chuột. Điều khiển tay có bảng minh họa ký hiệu; Điện thoại có hướng dẫn ghép nối và hiệu chỉnh riêng.",
        "phone",
      ],
      [
        ".studio-active-workspace",
        "So sánh các lần đo",
        "Ghi nhận kết quả, đổi một thông số mỗi lần để so sánh. Dùng nút đặt lại trong bài khi cần bắt đầu từ điều kiện ban đầu.",
        "record",
      ],
    ],
    ".studio-active-workspace canvas",
  ),
  login: define(
    "login",
    [
      [
        ".auth-form-section .detail-tabs",
        "Đăng nhập hoặc tạo tài khoản",
        "Chọn Đăng nhập nếu đã có tài khoản, hoặc Tạo tài khoản để bắt đầu.",
      ],
      [
        ".auth-form-section form",
        "Nhập thông tin của bạn",
        "Chọn vai trò phù hợp khi đăng ký. Giáo viên quản lý lớp và giao bài; học sinh nhận bài và thực hành. Ghi nhớ đăng nhập giúp giữ phiên trên trình duyệt này.",
        "record",
      ],
    ],
    ".auth-form-section form",
  ),
  assignmentPractice: define("assignment-practice", [
    [
      ".science-lesson",
      "Đọc yêu cầu bài thực hành",
      "Xem nhiệm vụ và thông số cần đạt trước khi thao tác. Làm theo từng bước khảo sát của bài.",
    ],
    [
      ".science-lesson",
      "Thực hành và trả lời",
      "Điều chỉnh mô hình, quan sát kết quả rồi trả lời các câu hỏi của giáo viên. Kiểm tra lại trước khi chọn Nộp bài.",
      "record",
    ],
  ]),
  remoteConnect: define("remote-connect", [
    [
      ".remote-connect",
      "Ghép điện thoại với máy tính",
      "Trên máy tính, mở Điện thoại trong lab rồi quét QR hoặc nhập mã PIN tại đây. Giữ cửa sổ lab trên máy tính đang mở.",
      "phone",
    ],
    [
      "#room-pin",
      "Nhập đúng mã phòng",
      "Dùng mã đang hiển thị trên máy tính. Khi kết nối qua mạng nội bộ, cả hai thiết bị cần cùng Wi‑Fi. Cảm biến chuyển động cần kết nối HTTPS.",
    ],
  ]),
  remoteSetup: define("remote-setup", [
    [
      ".remote-setup",
      "Chọn cách điều khiển",
      "Bấm Bắt đầu điều khiển và cho phép cảm biến góc nghiêng trên điện thoại. Màn hình hướng về bạn; webcam máy tính theo tay/cổ tay, không cần dấu nhận diện.",
      "phone",
    ],
    [
      ".remote-connection",
      "Kiểm tra kết nối",
      "Chờ trạng thái máy tính đang nhận điều khiển trước khi thực hành. Khi đường truyền mất hoặc chậm, hệ thống khóa rót.",
      "observe",
    ],
  ]),
  remoteControl: define("remote-control", [
    [
      ".phone-bottom-actions",
      "Hiệu chỉnh hướng cầm",
      "Giữ điện thoại thoải mái, màn hình hướng về bạn rồi bấm Cân bằng 0°. Khi cầm bình, tư thế này làm mốc góc nghiêng; webcam lấy vị trí tay.",
      "phone",
    ],
    [
      ".bottle-grip",
      "Nâng và di chuyển lọ",
      "Để webcam nhìn thấy tay/cổ tay đang cầm điện thoại. Bấm Cầm bình rồi dịch và nâng tay để di chuyển bình. Mặt lưng điện thoại có thể hướng về webcam; màn hình vẫn hướng về bạn.",
      "observe",
    ],
    [
      ".bottle-status",
      "Cho phép rót có chủ đích",
      "Khi đang cầm bình, đưa miệng lọ lên trên cốc rồi nghiêng điện thoại. Bấm Đặt bình xuống để dừng. Khi tay bị che hoặc cảm biến mất tín hiệu, dòng rót tạm dừng.",
      "record",
    ],
  ]),
  gameLobby: define("practice-lobby", [
    [
      ".practice-workspace main",
      "Chọn nội dung luyện tập",
      "Chọn khối kiến thức và chế độ chơi. Xem quy tắc, rồi chọn Bắt đầu khi đã sẵn sàng.",
    ],
    [
      "#btn-leaderboard",
      "Theo dõi tiến bộ",
      "Bảng xếp hạng giúp đối chiếu thành tích. Đăng nhập để lưu điểm và tiến độ theo tài khoản.",
      "record",
    ],
  ]),
  gamePlay: {
    ...define("practice-playing", [
      [
        ".practice-workspace main",
        "Nối hai vế phương trình",
        "Chọn hoặc kéo từ một chất ở cột A tới phần sản phẩm phù hợp ở cột B. Ghép đúng sẽ hiện phương trình và giải thích.",
        "observe",
      ],
      [
        ".app-contextbar",
        "Điểm và thời gian",
        "Theo dõi điểm, chuỗi đúng và thời gian hoặc số lượt của chế độ đang chơi. Đóng hướng dẫn để tiếp tục ván.",
        "record",
      ],
    ]),
    auto: false,
  },
};

export const physicsPracticeGuides = Object.fromEntries(
  PHYSICS_2D_LESSONS.map((lesson) => [
    lesson.id,
    define(
      `physics-${lesson.id}`,
      [
        [
          ".experiment-parameters",
          lesson.title,
          "Nhập giá trị hoặc kéo thanh trượt để đặt điều kiện khảo sát. Đổi một thông số mỗi lần để nhận ra tác động của nó.",
        ],
        [
          ".experiment-stage",
          "Quan sát và chạy mô hình",
          "Với bài chuyển động, dùng nút Chạy hoặc Tạm dừng. Với bài tĩnh, thay thông số để xem hình và số đo cập nhật. Hình hướng dẫn trong bài chỉ rõ từng bước.",
          "observe",
        ],
        [
          ".experiment-readings",
          "Đo, so sánh và lưu kết quả",
          "Đọc các đại lượng và phương trình; ghi từng lần đo vào sổ thực hành rồi so sánh. Có thể xuất CSV từ sổ khi cần nộp hoặc phân tích.",
          "record",
        ],
      ],
      ".experiment-stage",
    ),
  ]),
);

const dashboardDescriptions: Record<string, [string, string]> = {
  "teacher-overview": [
    "Không gian giáo viên",
    "Từ đây bạn theo dõi lớp, số học sinh, bài đã giao và kết quả. Chọn mục bên trái để mở từng phần.",
  ],
  "teacher-classes": [
    "Quản lý lớp học",
    "Chọn Tạo lớp học, nhập tên, môn và khối. Gửi mã tham gia của lớp cho học sinh; mở một lớp để xem danh sách và giao bài.",
  ],
  "teacher-assignments": [
    "Giao bài thực hành",
    "Chọn Giao bài, chọn lớp và thí nghiệm, đặt yêu cầu và hạn nộp. Danh sách giúp theo dõi các bài đã giao.",
  ],
  "teacher-results": [
    "Đọc kết quả và báo cáo",
    "Chọn lớp hoặc bài để xem lượt nộp và điểm. Mở bài làm để đọc câu trả lời, quá trình thực hành và phản hồi.",
  ],
  "student-overview": [
    "Không gian học sinh",
    "Ưu tiên các bài gần hạn ở phần tổng quan. Tham gia lớp bằng mã giáo viên gửi để nhận bài và theo dõi tiến độ.",
  ],
  "student-classes": [
    "Tham gia lớp học",
    "Chọn Tham gia lớp và nhập đúng mã. Mỗi lớp hiển thị môn, giáo viên và các bài thực hành liên quan.",
  ],
  "student-assignments": [
    "Mở và hoàn thành bài",
    "Chọn bài được giao, đọc yêu cầu rồi mở phòng thực hành. Thực hiện thí nghiệm, trả lời câu hỏi và dùng Nộp bài khi đã hoàn thành.",
  ],
  "student-results": [
    "Xem điểm và phản hồi",
    "Chọn bài đã nộp để xem điểm, câu trả lời và phản hồi. Đối chiếu những phần cần cải thiện trước lần thực hành tiếp theo.",
  ],
  "student-activity": [
    "Nhật ký học tập",
    "Xem những lần thực hành và hoạt động đã được ghi nhận theo thời gian để theo dõi tiến bộ.",
  ],
};
export const dashboardGuides = Object.fromEntries(
  Object.entries(dashboardDescriptions).map(([id, [title, description]]) => [
    id,
    define(id, [
      [".workspace-pageheading", title, description],
      [
        ".workspace-sidebar",
        "Chuyển giữa các phần",
        "Dùng danh mục để mở lớp, bài tập và kết quả. Trên màn hình nhỏ, danh mục có thể cuộn ngang hoặc thu gọn.",
      ],
      [
        ".workspace-main",
        "Thao tác trong phần đang chọn",
        "Đọc thông tin và các nút hành động của từng mục. Có thể mở lại hướng dẫn này bằng nút Hướng dẫn ở đầu trang.",
        "record",
      ],
    ]),
  ]),
);
