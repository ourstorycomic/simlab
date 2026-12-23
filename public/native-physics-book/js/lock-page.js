// Trang "chương bị khoá" (đọc thử): thay nội dung chương ngoài phần đọc thử khi người đọc chưa sở hữu sách.
// Trang trái: giới thiệu chương (tên các trang), giá, nút Mua / Đăng nhập. Trang phải: chồng sách buộc dây + ổ khoá lớn.
// Dùng chung mọi môn; main.js gọi lockedPage() trong show() khi chương bị khoá.
import * as THREE from 'three';
import * as T from './engine/toys.js';

const esc = (s) => String(s ?? '').replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const vnd = (n) => `${Number(n).toLocaleString('vi-VN')} đ`;
const hexNum = (h) => parseInt(String(h).replace('#', ''), 16);

/**
 * @param mon     thông tin môn (mon.js)
 * @param L       chương bị khoá { id, no, title, pages }
 * @param access  { price, preview:[số chương], loggedIn }
 * @param open    danh sách chương đọc thử [{ id, no, title }] để gợi ý đọc
 */
export function lockedPage({ mon, L, access, open }) {
  const name = mon.title.replace('\n', ' ');
  const total = mon.chapters?.length || 0;
  const tryList = open.length
    ? open.map((c) => `<a href="#" data-go="${c.id}/1">Chương ${c.no} · ${esc(c.title)}</a>`).join('')
    : '<span class="muted">Sách này chưa mở chương đọc thử nào.</span>';
  const what = L.no ? `Chương ${L.no} · ${esc(L.title)}` : esc(L.title);
  const html = `
  <div class="lock-card">
    <div class="lock-badge">🔒 Ngoài phần đọc thử</div>
    <p class="lead">Bạn đang đọc thử <b>SuperBook ${esc(name)}</b>. Mua sách để mở <b>${what}</b> và toàn bộ ${total ? `${total} chương` : 'nội dung'} còn lại.</p>
    <div class="lock-buy">
      <div class="lock-price">${vnd(access.price)}<span>Trọn bộ · mua một lần, đọc mãi mãi</span></div>
      <button class="lock-btn" data-buy>${access.loggedIn ? `Mua sách · ${vnd(access.price)}` : 'Đăng nhập để mua sách'}</button>
      ${access.loggedIn ? '' : '<p class="lock-small">Đã mua rồi? <a href="#" data-login>Đăng nhập</a> để mở khoá.</p>'}
      <p class="lock-small lock-err" hidden></p>
    </div>
    ${L.pages?.length ? `<h3>Trong ${L.no ? 'chương' : 'phần'} này · ${L.pages.length} trang</h3>
    <ol class="lock-pages">${L.pages.map((p) => `<li>${esc(p.title)}</li>`).join('')}</ol>` : ''}
    <h3>Đọc thử miễn phí</h3>
    <div class="lock-try">${tryList}</div>
  </div>`;

  return {
    title: L.no ? `${L.title}` : L.title,
    caption: ['Chương này đang khoá', 'Chạm vào ổ khoá để xem cách mở; mua sách để đọc trọn bộ'],
    html,
    scene(ctx) {
      const cloth = hexNum(mon.cloth || '#1f3d5c');
      // chồng 3 cuốn sách: bìa vải màu của môn + khối giấy màu da
      const stack = new THREE.Group();
      const books = [[2.3, 3.0, cloth, 0.04], [2.15, 2.85, 0x8a5a2b, -0.06], [2.25, 2.95, 0x3f6b4f, 0.05]];
      let y = 0;
      books.forEach(([w, d, col, rot], i) => {
        const g = new THREE.Group();
        const cover = T.rbox(w, 0.34, d, col, 0.05); cover.position.y = 0.17; g.add(cover);
        const paper = T.rbox(w - 0.12, 0.26, d - 0.1, 0xf2e6cc, 0.03); paper.position.set(0.07, 0.17, 0); g.add(paper);
        g.position.y = y; g.rotation.y = rot; y += 0.36;
        g.userData.i = i;
        stack.add(g);
      });
      // dây buộc quanh chồng sách
      const strapA = T.rbox(0.16, y + 0.06, 3.1, 0x6b4a2b, 0.04); strapA.position.set(0, (y + 0.06) / 2 - 0.02, 0); stack.add(strapA);
      const strapB = T.rbox(2.45, y + 0.06, 0.16, 0x6b4a2b, 0.04); strapB.position.set(0, (y + 0.06) / 2 - 0.02, 0); stack.add(strapB);
      stack.position.set(0, 0, -0.9);
      ctx.add(stack, { pop: true });

      // ổ khoá lớn treo trước chồng sách
      const lock = T.padlock(T.PAL.mustard);
      lock.scale.setScalar(3.4);
      lock.position.set(0, 0, 1.15);
      ctx.add(lock, { pop: true, delay: 250 });
      const label = T.printedText(access.price === 0 ? 'Miễn phí' : vnd(access.price), { h: 0.42, color: '#1f3d5c' });
      label.position.set(-0.75, 0.006, 2.25);
      ctx.add(label, { pop: false });

      // lắc nhẹ cho sinh động
      ctx.onFrame((dt, t) => { lock.rotation.z = Math.sin(t * 1.6) * 0.06; lock.rotation.y = Math.sin(t * 0.7) * 0.25; });

      ctx.pick(lock, async () => {
        const sh = lock.userData.shackle;
        ctx.info('Mở khoá chương này', access.loggedIn
          ? `Mua <b>SuperBook ${esc(mon.title.replace('\n', ' '))}</b> (${vnd(access.price)}) bằng mã VietQR. Thanh toán xong, mọi chương tự mở.`
          : 'Đăng nhập rồi mua sách. Nếu đã mua bằng tài khoản khác, hãy đăng nhập đúng tài khoản đó.');
        await ctx.tween(260, (k) => { sh.position.y = 0.28 + Math.sin(Math.PI * k) * 0.05; });
        ctx.squash(lock, 0.12, 380);
      });
      ctx.status('<div class="st-op">🔒 Chương đang khoá — bạn đang đọc thử, mua sách để mở toàn bộ.</div>');
    },
  };
}
