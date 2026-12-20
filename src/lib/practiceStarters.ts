/** Curated entry points use the same experiments and models as the full catalogue. */
export const chemistryStarters = [
  { id: "exp-agno3-nacl", title: "Tạo kết tủa trắng", formula: "AgNO₃ + NaCl", outcome: "Nhìn thấy chất rắn xuất hiện trong dung dịch.", kind: "precipitate" },
  { id: "exp-fe-cuso4", title: "Sắt làm đổi màu dung dịch", formula: "Fe + CuSO₄", outcome: "Quan sát lớp đồng bám trên sắt.", kind: "metal" },
  { id: "exp-iot-tinhbot", title: "Nhận biết tinh bột", formula: "Iot + tinh bột", outcome: "Theo dõi màu xanh tím đặc trưng.", kind: "color" },
] as const;

export function chemistryNextStep(hasFirst: boolean, hasSecond: boolean, reacting: boolean, hasResult: boolean) {
  if (reacting) return { step: 1, title: "Đang quan sát phản ứng", description: "Theo dõi màu sắc, chất rắn và khí trong dụng cụ. Kết quả sẽ xuất hiện khi mô phỏng hoàn tất." };
  if (hasResult) return { step: 2, title: "Đọc kết quả và đối chiếu", description: "Mở phần kết quả để xem hiện tượng, phương trình và nguồn video phù hợp nếu có." };
  if (hasSecond) return { step: 1, title: "Hai chất đã sẵn sàng", description: "Mô phỏng sẽ tự bắt đầu sau khi thêm chất thứ hai. Có thể bấm Phản ứng để chạy ngay." };
  if (hasFirst) return { step: 0, title: "Chọn thêm chất thứ hai", description: "Nhấp một lọ khác trong kho bên trái. Mô phỏng tự chạy sau khi hai chất được thêm vào." };
  return { step: 0, title: "Bắt đầu bằng một thí nghiệm mẫu", description: "Chọn một mẫu bên dưới để có sẵn hóa chất, hoặc chọn từng chất trong kho bên trái." };
}
