// Bộ chạy Python cho các ô "Thử code". Tải Pyodide khi cần (lần đầu ~10 MB).
let worker = null;
let readyP = null;
let seq = 0;
const TIMEOUT = 6000;

function boot() {
  worker = new Worker(new URL('./py-worker.js', import.meta.url));
  readyP = new Promise((resolve, reject) => {
    const onMsg = (e) => { if (e.data.type === 'ready') { worker.removeEventListener('message', onMsg); resolve(); } };
    worker.addEventListener('message', onMsg);
    worker.addEventListener('error', (e) => reject(e));
  });
}

export function pyReady() { return !!readyP && worker !== null; }

/** Gọi onOut(text, kind) cho từng dòng in ra. kind: 'out' | 'err'. */
export async function runPython(code, { stdin = '', onOut = () => {}, onStatus = () => {} } = {}) {
  if (!worker) { onStatus('Đang tải Python (lần đầu có thể mất vài giây)…'); boot(); }
  try { await readyP; } catch { return { ok: false, error: 'Không tải được Python. Hãy kiểm tra kết nối Internet.' }; }
  onStatus('');
  const id = ++seq;
  return new Promise((resolve) => {
    const timer = setTimeout(() => {
      worker.terminate();
      worker = null; readyP = null;
      resolve({ ok: false, error: `Chương trình chạy quá ${TIMEOUT / 1000} giây và đã bị dừng (có thể bị vòng lặp vô hạn).` });
    }, TIMEOUT);
    const onMsg = (e) => {
      const m = e.data;
      if (m.id !== id) return;
      if (m.type === 'out' || m.type === 'err') { onOut(m.text, m.type); return; }
      clearTimeout(timer);
      worker.removeEventListener('message', onMsg);
      resolve(m.type === 'done' ? { ok: true } : { ok: false, error: m.text });
    };
    worker.addEventListener('message', onMsg);
    worker.postMessage({ id, code, stdin });
  });
}

const HINTS = [
  [/IndentationError/, 'Lỗi thụt lề: các lệnh trong cùng một khối phải thụt vào bằng nhau (thường là 4 dấu cách).'],
  [/SyntaxError/, 'Lỗi cú pháp: kiểm tra dấu hai chấm (:) sau if/for/while/def, dấu ngoặc và dấu nháy.'],
  [/NameError/, 'Tên chưa được định nghĩa: biến/hàm chưa được gán hoặc gõ sai tên (chú ý chữ hoa – chữ thường).'],
  [/ZeroDivisionError/, 'Chia cho 0: hãy kiểm tra mẫu số trước khi chia.'],
  [/IndexError/, 'Chỉ số vượt quá phạm vi: danh sách n phần tử có chỉ số từ 0 đến n − 1.'],
  [/TypeError/, 'Sai kiểu dữ liệu: ví dụ cộng xâu với số. Dùng int(), float(), str() để chuyển kiểu.'],
  [/ValueError/, 'Giá trị không hợp lệ: ví dụ int("abc"). Kiểm tra dữ liệu nhập vào.'],
  [/EOFError/, 'Chương trình cần nhập dữ liệu: hãy điền vào ô "Dữ liệu vào" (mỗi dòng một giá trị).'],
];

/** Rút gọn thông báo lỗi Python + gợi ý tiếng Việt. */
export function explainError(msg) {
  const lines = String(msg).trim().split('\n').filter((l) => !/File "<exec>"|pyodide|_pyodide|^\s*\^+\s*$/.test(l) || /line \d+/.test(l));
  const last = lines[lines.length - 1] || msg;
  const lineNo = (String(msg).match(/File "<exec>", line (\d+)/g) || []).pop()?.match(/\d+/)?.[0];
  const hint = HINTS.find(([re]) => re.test(msg))?.[1] || '';
  return { last, lineNo, hint };
}
