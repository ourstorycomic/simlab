/* Chạy Python thật (Pyodide) trong một Web Worker riêng,
   để vòng lặp vô hạn không làm treo trang sách. */
/* global importScripts, loadPyodide */
importScripts('/native-physics-book/vendor/pyodide/pyodide.js');

let py = null;
const ready = (async () => {
  py = await loadPyodide({ indexURL: '/native-physics-book/vendor/pyodide/' });
  postMessage({ type: 'ready' });
})();

onmessage = async (e) => {
  const { id, code, stdin } = e.data;
  await ready;
  const lines = (stdin || '').split('\n');
  py.setStdout({ batched: (s) => postMessage({ id, type: 'out', text: s }) });
  py.setStderr({ batched: (s) => postMessage({ id, type: 'err', text: s }) });
  py.setStdin({ stdin: () => (lines.length ? lines.shift() : null) });
  try {
    // mỗi lần chạy dùng một không gian tên mới, không dính biến của lần trước
    const ns = py.globals.get('dict')();
    await py.runPythonAsync(code, { globals: ns });
    ns.destroy();
    postMessage({ id, type: 'done' });
  } catch (err) {
    postMessage({ id, type: 'error', text: String(err && err.message ? err.message : err) });
  }
};
