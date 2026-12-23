// Các khối nội dung dùng chung khi viết bài học.
import { progress } from '../progress.js';
const L = 'abcd';

/** Phiếu "Dự đoán trước khi xem" — chọn đáp án, rồi chạy mô hình để kiểm tra. */
export const predict = ({ q, options, answer, run, explain }) => `
<div class="predict" data-answer="${answer}"${run ? ` data-run="${run}"` : ''}>
  <div class="predict-head">Dự đoán trước khi xem</div>
  <p class="q">${q}</p>
  <div class="opts">${options.map((o, i) => `<button class="opt" data-opt="${L[i]}"><b>${L[i].toUpperCase()}.</b> ${o}</button>`).join('')}</div>
  <button class="pill check" disabled>${run ? 'Kiểm tra bằng mô hình 3D' : 'Xem đáp án'}</button>
  <div class="feedback" hidden>${explain}</div>
</div>`;

/** Câu hỏi trắc nghiệm nhiều lựa chọn. */
export const mcq = (list) => `
<div class="quiz">
${list.map((it, n) => `
  <div class="mcq" data-answer="${it.answer}">
    <p class="q"><b>Câu ${n + 1}.</b> ${it.q}</p>
    <div class="opts">${it.options.map((o, i) => `<button class="opt" data-opt="${L[i]}"><b>${L[i].toUpperCase()}.</b> ${o}</button>`).join('')}</div>
    <div class="feedback" hidden>${it.explain || ''}</div>
  </div>`).join('')}
  <div class="score" hidden></div>
</div>`;

/** Câu hỏi Đúng/Sai 4 ý (dạng thức đề thi Tốt nghiệp THPT từ 2025). */
export const tf = ({ title = 'Câu hỏi Đúng – Sai', stem, items }) => `
<div class="tf">
  <p class="q"><b>${title}.</b> ${stem}</p>
  <table>${items.map((it, i) => `
    <tr data-answer="${it.a ? 'd' : 's'}">
      <td><b>${L[i]})</b> ${it.s}</td>
      <td><button class="tfb" data-v="d">Đúng</button><button class="tfb" data-v="s">Sai</button></td>
    </tr>`).join('')}
  </table>
  <div class="feedback" hidden><ul>${items.map((it, i) => `<li><b>${L[i]}) ${it.a ? 'Đúng' : 'Sai'}.</b> ${it.why}</li>`).join('')}</ul></div>
</div>`;

export const keybox = (title, html) => `<div class="keybox"><div class="keybox-title">${title}</div>${html}</div>`;

export const teacher = (html) => `<aside class="teacher"><div class="teacher-title">Dành cho giáo viên</div>${html}</aside>`;

/** Khối mã Python, mỗi dòng một span để có thể tô sáng. */
export const code = (lines, id = 'code') => `<pre class="code" id="${id}">${lines.map((l) => `<span class="ln">${hl(l) || ' '}</span>`).join('')}</pre>`;

function hl(line) {
  const esc = line.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
  const i = esc.indexOf('#');
  const body = i >= 0 ? esc.slice(0, i) : esc;
  const cm = i >= 0 ? `<span class="cm">${esc.slice(i)}</span>` : '';
  const FN = new Set(['range', 'len', 'print', 'input', 'int', 'float', 'str', 'type', 'bool', 'list']);
  return body.replace(/("[^"]*"|'[^']*')|\b(def|for|in|if|elif|else|while|and|or|not|return|break|continue|True|False|None|range|len|print|input|int|float|str|type|bool|list)\b/g,
    (m, s) => (s ? `<span class="st">${m}</span>` : FN.has(m) ? `<span class="fn">${m}</span>` : `<span class="kw">${m}</span>`)) + cm;
}

const escHtml = (s) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');

/** Ô thử code Python thật: sửa code, bấm Chạy, xem kết quả. */
export const tryPy = ({ code, stdin = null, title = 'Thử viết code' }) => `
<div class="trypy">
  <div class="trypy-head">${title} <span>Python</span></div>
  <textarea class="trypy-code" spellcheck="false" rows="${Math.min(14, code.split('\n').length + 1)}" data-orig="${escHtml(code).replace(/"/g, '&quot;')}">${escHtml(code)}</textarea>
  ${stdin !== null ? `<label class="trypy-label">Dữ liệu vào (mỗi dòng một giá trị)</label><textarea class="trypy-in" rows="2" spellcheck="false">${escHtml(stdin)}</textarea>` : ''}
  <div class="trypy-bar"><button class="pill primary run">▶ Chạy</button><button class="pill reset">Khôi phục</button><span class="trypy-status"></span></div>
  <pre class="trypy-out" hidden></pre>
</div>`;

/** Gắn hành vi cho các khối tương tác trong trang. */
export function wireInteractive(root, ctx) {
  root.querySelectorAll('.trypy').forEach((box) => {
    const ta = box.querySelector('.trypy-code');
    const inp = box.querySelector('.trypy-in');
    const out = box.querySelector('.trypy-out');
    const status = box.querySelector('.trypy-status');
    const run = box.querySelector('.run');
    ta.addEventListener('keydown', (e) => {
      if (e.key === 'Tab') {
        e.preventDefault();
        const s = ta.selectionStart;
        ta.setRangeText('    ', s, ta.selectionEnd, 'end');
      }
      e.stopPropagation();
    });
    box.querySelector('.reset').addEventListener('click', () => {
      const t = document.createElement('textarea'); t.innerHTML = ta.dataset.orig; ta.value = t.value;
      out.hidden = true;
    });
    run.addEventListener('click', async () => {
      run.disabled = true;
      out.hidden = false;
      out.innerHTML = '';
      const emit = (type, detail) => ctx.page.dispatchEvent(new CustomEvent(type, { detail }));
      emit('py-start', { code: ta.value });
      const { runPython, explainError } = await import('./py.js');
      const res = await runPython(ta.value, {
        stdin: inp ? inp.value : '',
        onStatus: (s) => { status.textContent = s; },
        onOut: (text, kind) => {
          const line = document.createElement('span');
          line.className = kind === 'err' ? 'e' : '';
          line.textContent = text + '\n';
          out.append(line);
          emit('py-out', { text, kind });
        },
      });
      if (!res.ok) {
        const { last, lineNo, hint } = explainError(res.error);
        const el = document.createElement('span');
        el.className = 'e';
        el.textContent = `${lineNo ? `Dòng ${lineNo}: ` : ''}${last}\n`;
        out.append(el);
        if (hint) { const h = document.createElement('span'); h.className = 'h'; h.textContent = '💡 ' + hint; out.append(h); }
        emit('py-out', { text: last, kind: 'err' });
      }
      if (!out.textContent) out.innerHTML = '<span class="h">(Chương trình không in ra gì)</span>';
      emit('py-done', { ok: res.ok });
      status.textContent = res.ok ? '✓ Chạy xong' : '';
      run.disabled = false;
    });
  });

  root.querySelectorAll('.predict').forEach((box) => {
    const opts = [...box.querySelectorAll('.opt')];
    const check = box.querySelector('.check');
    const fb = box.querySelector('.feedback');
    let chosen = null, revealed = false, running = false;
    opts.forEach((b) => b.addEventListener('click', () => {
      if (revealed) return;
      chosen = b.dataset.opt;
      opts.forEach((o) => o.classList.toggle('chosen', o === b));
      check.disabled = false;
    }));
    check.addEventListener('click', async () => {
      if (running) return;
      const run = ctx.runs[box.dataset.run];
      running = true;
      check.disabled = true;
      if (run) { check.textContent = 'Đang chạy mô hình…'; await run(); }
      if (!ctx.alive) return;
      running = false;
      check.disabled = false;
      if (!revealed) {
        revealed = true;
        const ok = chosen === box.dataset.answer;
        opts.forEach((o) => {
          o.disabled = true;
          o.classList.remove('chosen');
          if (o.dataset.opt === box.dataset.answer) o.classList.add('right');
          else if (o.dataset.opt === chosen) o.classList.add('wrong');
        });
        fb.innerHTML = `<span class="verdict ${ok ? 'ok' : 'no'}">${ok ? 'Chính xác!' : 'Chưa đúng.'}</span> ${fb.innerHTML}`;
        fb.hidden = false;
      }
      check.textContent = run ? 'Chạy lại mô hình' : 'Đã hiện đáp án';
      if (!run) check.disabled = true;
    });
  });

  root.querySelectorAll('.quiz').forEach((quiz, qi) => {
    const items = [...quiz.querySelectorAll('.mcq')];
    const score = quiz.querySelector('.score');
    let done = 0, right = 0;
    items.forEach((q) => {
      const opts = [...q.querySelectorAll('.opt')];
      opts.forEach((b) => b.addEventListener('click', () => {
        if (q.dataset.done) return;
        q.dataset.done = '1';
        const ok = b.dataset.opt === q.dataset.answer;
        done++; if (ok) right++;
        opts.forEach((o) => {
          o.disabled = true;
          if (o.dataset.opt === q.dataset.answer) o.classList.add('right');
          else if (o === b) o.classList.add('wrong');
        });
        const fb = q.querySelector('.feedback');
        fb.innerHTML = `<span class="verdict ${ok ? 'ok' : 'no'}">${ok ? 'Đúng.' : 'Sai.'}</span> ${fb.innerHTML}`;
        fb.hidden = false;
        if (done === items.length) {
          score.hidden = false;
          score.textContent = `Kết quả: ${right}/${items.length} câu đúng.`;
          progress.quiz(`mcq${qi}`, right, items.length);
        }
      }));
    });
  });

  root.querySelectorAll('.tf').forEach((box, bi) => {
    const rows = [...box.querySelectorAll('tr')];
    let done = 0, right = 0;
    rows.forEach((tr) => tr.querySelectorAll('.tfb').forEach((b) => b.addEventListener('click', () => {
      if (tr.dataset.done) return;
      tr.dataset.done = '1';
      done++;
      const ok = b.dataset.v === tr.dataset.answer;
      if (ok) right++;
      tr.querySelectorAll('.tfb').forEach((x) => {
        x.disabled = true;
        if (x.dataset.v === tr.dataset.answer) x.classList.add('right');
        else if (x === b) x.classList.add('wrong');
      });
      if (done === rows.length) {
        const fb = box.querySelector('.feedback');
        fb.insertAdjacentHTML('afterbegin', `<div class="score">Bạn trả lời đúng ${right}/${rows.length} ý.</div>`);
        progress.quiz(`tf${bi}`, right, rows.length);
        fb.hidden = false;
      }
    })));
  });
}
