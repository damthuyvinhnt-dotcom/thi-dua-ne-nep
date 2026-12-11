// XOAY ẢNH sổ đầu bài khi duyệt (1.77.0, sếp yêu cầu 11/12/2026): ảnh cán sự chụp ngang/ngược khó đọc.
// Xoay ngay trên trình duyệt (vẽ lại bằng canvas), máy NHỚ góc xoay của từng ảnh (localStorage) nên mở lại vẫn đúng chiều.
// Không sửa ảnh gốc trên máy chủ.
const KHOA = (id) => `xoayAnh:${id}`;
export const gocXoay = (id) => (Number(localStorage.getItem(KHOA(id))) || 0) % 360;
const datGoc = (id, g) => { g = ((g % 360) + 360) % 360; if (g) localStorage.setItem(KHOA(id), String(g)); else localStorage.removeItem(KHOA(id)); return g; };

/** Vẽ ảnh img (có data-goc = địa chỉ ảnh gốc) theo góc đã nhớ của ảnh id. */
export function veXoay(img, id) {
  const goc = img.dataset.goc || img.getAttribute('src');
  img.dataset.goc = goc;
  const g = gocXoay(id);
  if (img._blob) { URL.revokeObjectURL(img._blob); img._blob = null; }
  if (!g) { img.src = goc; return; }
  const im = new Image();
  im.onload = () => {
    const c = document.createElement('canvas');
    const dung = g === 90 || g === 270;
    c.width = dung ? im.naturalHeight : im.naturalWidth; c.height = dung ? im.naturalWidth : im.naturalHeight;
    const x = c.getContext('2d');
    x.translate(c.width / 2, c.height / 2); x.rotate((g * Math.PI) / 180);
    x.drawImage(im, -im.naturalWidth / 2, -im.naturalHeight / 2);
    c.toBlob((b) => { if (!b) return; img._blob = URL.createObjectURL(b); img.src = img._blob; }, 'image/jpeg', 0.92);
  };
  im.src = goc;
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
    datGoc(id, gocXoay(id) + Number(b.dataset.huong));
    document.querySelectorAll(`img[data-anh-id="${id}"]`).forEach((img) => veXoay(img, id)); // cả ảnh nhỏ bên cạnh lẫn ảnh phóng to
  }));
}
