// XOAY ẢNH sổ đầu bài khi duyệt (1.77.0, sếp yêu cầu 11/12/2026): ảnh cán sự chụp ngang/ngược khó đọc.
// Xoay ngay trên trình duyệt (vẽ lại bằng canvas), máy NHỚ góc xoay của từng ảnh (localStorage) nên mở lại vẫn đúng chiều.
// Không sửa ảnh gốc trên máy chủ.
// 1.78.0 (sếp yêu cầu 11/12/2026 "chỗ nào có ảnh thì có chức năng xoay ảnh"): MỌI ảnh hiện trên web tự có nút ⟲ ⟳ (tuDongXoay),
// gồm ảnh ô Tổng hợp chung, ảnh cắt theo ngày, ảnh nề nếp, hội thi, biên bản vệ sinh, ảnh chọn trước khi tải, khung xem ảnh to…
// Ảnh có địa chỉ /api/… được nhớ góc theo địa chỉ; ảnh tạm (cắt ra, chưa tải lên) chỉ xoay để xem. Chỉ xoay để XEM: không đổi ảnh gửi lên máy chủ.
const KHOA = (id) => `xoayAnh:${id}`;
export const gocXoay = (id) => (Number(localStorage.getItem(KHOA(id))) || 0) % 360;
const datGoc = (id, g) => { g = ((g % 360) + 360) % 360; if (g) localStorage.setItem(KHOA(id), String(g)); else localStorage.removeItem(KHOA(id)); return g; };

/** Khoá nhớ góc của ảnh: data-xoay-khoa > data-anh-id > số ảnh sổ đầu bài > địa chỉ /api/… (bỏ ?t=…). null = ảnh tạm, không nhớ. */
function khoaCua(img) {
  if (img.dataset.xoayKhoa) return img.dataset.xoayKhoa;
  if (img.dataset.anhId) return img.dataset.anhId;
  const s = img.dataset.goc || img.getAttribute('src') || '';
  const m = s.match(/\/api\/bao-cao-lop\/anh\/(\d+)/); if (m) return m[1];
  if (s.startsWith('/api/')) return s.split('?')[0];
  return null;
}

/** Vẽ lại ảnh img (giữ địa chỉ gốc ở data-goc) theo góc g. */
function veGoc(img, g) {
  const goc = img.dataset.goc || img.getAttribute('src');
  if (!goc) return;
  img.dataset.goc = goc;
  const lan = (img._lanXoay = (img._lanXoay || 0) + 1); // bấm nhanh nhiều lần: chỉ lần cuối được vẽ
  const cu = img._blob; img._blob = null;
  if (!g) { img.src = goc; if (cu) setTimeout(() => URL.revokeObjectURL(cu), 3000); return; }
  const im = new Image();
  im.onload = () => {
    if (lan !== img._lanXoay) return;
    const c = document.createElement('canvas');
    const dung = g === 90 || g === 270;
    c.width = dung ? im.naturalHeight : im.naturalWidth; c.height = dung ? im.naturalWidth : im.naturalHeight;
    const x = c.getContext('2d');
    x.translate(c.width / 2, c.height / 2); x.rotate((g * Math.PI) / 180);
    x.drawImage(im, -im.naturalWidth / 2, -im.naturalHeight / 2);
    c.toBlob((b) => { if (!b || lan !== img._lanXoay) return; img._blob = URL.createObjectURL(b); img.src = img._blob; if (cu) setTimeout(() => URL.revokeObjectURL(cu), 3000); }, 'image/jpeg', 0.92);
  };
  im.src = goc;
}

/** Vẽ ảnh img theo góc đã nhớ của ảnh id (giữ cho mã cũ). */
export function veXoay(img, id) { veGoc(img, gocXoay(id)); }

/** Xoay ảnh img thêm h độ; ảnh có khoá thì nhớ góc và xoay luôn mọi ảnh cùng khoá đang hiện (ảnh nhỏ lẫn ảnh phóng to). */
function xoayThem(img, h) {
  const k = khoaCua(img);
  if (!k) { const g = (((Number(img.dataset.xoayGoc) || 0) + h) % 360 + 360) % 360; img.dataset.xoayGoc = String(g); veGoc(img, g); return; }
  const g = datGoc(k, gocXoay(k) + h);
  document.querySelectorAll('img').forEach((i) => { if (khoaCua(i) === k) veGoc(i, g); });
}

/** Máy chủ nhận ra ảnh id chụp lệch góc g (1.78.0): đặt góc xem mặc định nếu người dùng chưa tự xoay ảnh này. */
export function xoayMacDinh(id, g) {
  if (localStorage.getItem(KHOA(id)) !== null) return;
  const goc = datGoc(String(id), Number(g) || 0); if (!goc) return;
  document.querySelectorAll('img').forEach((i) => { if (khoaCua(i) === String(id)) veGoc(i, goc); });
}

/** Hai nút ⟲ ⟳ cho ảnh id (đặt ngay trên ảnh). */
export const nutXoay = (id) => `<div class="row" style="gap:6px;justify-content:flex-end;margin:2px 0 4px">
  <button type="button" class="btn ghost sm" data-xoay="${id}" data-huong="-90" title="Xoay ảnh sang trái 90°">⟲ Xoay trái</button>
  <button type="button" class="btn ghost sm" data-xoay="${id}" data-huong="90" title="Xoay ảnh sang phải 90°">⟳ Xoay phải</button></div>`;

/** Gắn nút xoay trong khung el: xoay mọi ảnh [data-anh-id="id"] trong el; áp góc đã nhớ cho ảnh lúc mở. */
export function ganXoay(el) {
  el.querySelectorAll('img[data-anh-id]').forEach((img) => { if (gocXoay(img.dataset.anhId)) veXoay(img, img.dataset.anhId); });
  el.querySelectorAll('[data-xoay]').forEach((b) => b.addEventListener('click', (e) => {
    e.preventDefault(); e.stopPropagation();
    const id = b.dataset.xoay;
    const g = datGoc(id, gocXoay(id) + Number(b.dataset.huong));
    document.querySelectorAll('img').forEach((img) => { if (khoaCua(img) === id) veGoc(img, g); }); // cả ảnh nhỏ bên cạnh lẫn ảnh phóng to
  }));
}

// ---------- Tự gắn nút xoay cho mọi ảnh (1.78.0)
const KIEU = `.xoay-tu{display:flex;gap:4px;justify-content:flex-end;margin:2px 0 3px;line-height:1}
.xoay-tu button{min-height:0;height:28px;min-width:30px;padding:0 6px;margin:0;border:1px solid var(--line,#cbd5e1);border-radius:7px;background:#fff;color:#1e3a8a;font-size:16px;font-weight:bold;cursor:pointer;box-shadow:none}
.xoay-tu button:hover{background:#eef3fb}.xoay-tu button:focus-visible{outline:2px solid var(--pri,#2563eb);outline-offset:1px}`;
const boQua = (img) => img.dataset.coXoay || img.dataset.anhId || img.hasAttribute('data-khong-xoay') || img.closest('header, .xoay-tu, [data-khong-xoay]');

function ganMot(img) {
  if (boQua(img) || !img.parentNode) return;
  img.dataset.coXoay = '1';
  const bar = document.createElement('div'); bar.className = 'xoay-tu';
  bar.innerHTML = '<button type="button" data-h="-90" title="Xoay ảnh sang trái 90° (chỉ xoay để xem, ảnh gốc không đổi)" aria-label="Xoay ảnh sang trái">⟲</button>'
    + '<button type="button" data-h="90" title="Xoay ảnh sang phải 90° (chỉ xoay để xem, ảnh gốc không đổi)" aria-label="Xoay ảnh sang phải">⟳</button>';
  bar.addEventListener('click', (e) => { const b = e.target.closest('button'); e.preventDefault(); e.stopPropagation(); if (b) xoayThem(img, Number(b.dataset.h)); });
  img.parentNode.insertBefore(bar, img);
  const k = khoaCua(img); const g = k ? gocXoay(k) : 0;
  if (g) veGoc(img, g);
}

/** Gọi một lần khi mở web: ảnh có sẵn và ảnh hiện ra sau này đều được gắn nút xoay. */
export function tuDongXoay() {
  if (typeof document === 'undefined' || document.getElementById('kieuXoayTu')) return;
  const st = document.createElement('style'); st.id = 'kieuXoayTu'; st.textContent = KIEU; document.head.appendChild(st);
  const quet = (n) => { if (n.nodeType !== 1) return; if (n.tagName === 'IMG') ganMot(n); else n.querySelectorAll?.('img').forEach(ganMot); };
  quet(document.body);
  new MutationObserver((ds) => { for (const d of ds) d.addedNodes.forEach(quet); }).observe(document.body, { childList: true, subtree: true });
}
