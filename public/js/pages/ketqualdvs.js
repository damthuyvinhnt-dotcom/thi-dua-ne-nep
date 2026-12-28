// KẾT QUẢ LAO ĐỘNG – VỆ SINH (1.107.0): xếp hạng theo số lần bị ghi, kèm ảnh biên bản từng lần. Chỉ xem. Tách từ tab cùng tên của trang Tổng hợp.
import { get } from '../api.js';
import { S, lamMoiTuan } from '../app.js';
import { esc, hangHtml, homNay, bang, xemAnhTo } from '../ui.js';

export async function render(root) {
  await lamMoiTuan();
  const h = homNay(); const t = S.tuans.find((x) => x.tu_ngay <= h && h <= x.den_ngay) || S.tuans.filter((x) => x.tu_ngay <= h).at(-1);
  const st = { hk: t?.hoc_ky || 1 };
  // Lớp bị ghi thì hiện ảnh biên bản của từng lần cạnh số lần (bấm để xem to); lỗi ghi ngoài biên bản hiện tên lỗi (1.110.0)
  const oLan = (x) => (!x.so_lan ? '0' : `<div style="display:flex;gap:10px;justify-content:flex-end;align-items:center;flex-wrap:wrap">${(x.lan || []).map((l) => { const ng = l.ngay ? `${l.ngay.slice(8, 10)}/${l.ngay.slice(5, 7)}` : `tuần ${l.so_tuan}`; return `<span class="noprint" style="text-align:center">${l.anh_id ? `<img src="/api/anh/${l.anh_id}" data-xem="/api/anh/${l.anh_id}" data-khong-xoay alt="Biên bản vệ sinh ngày ${ng} (lớp ${esc(x.ten)})" title="Bấm để xem biên bản ngày ${ng}" loading="lazy" style="display:block;width:56px;height:56px;object-fit:cover;border:1px solid #ccc;border-radius:6px;cursor:zoom-in">` : `<span class="small muted" style="display:block;width:150px;white-space:normal;line-height:1.25">${l.ngoai_bien_ban ? `ngoài biên bản: ${esc(l.loi)}` : 'chưa có ảnh'}</span>`}<span class="small muted">${ng}</span></span>`; }).join('')}<b>${x.so_lan}</b></div>`);
  async function tai() {
    root.innerHTML = '<h1>Kết quả lao động – vệ sinh</h1><p class="muted">Đang tính…</p>';
    let kq; try { kq = await get(`/tong-hop/ld-vs/${st.hk}`); } catch (e) { root.innerHTML = `<h1>Kết quả lao động – vệ sinh</h1><div class="note bad">${esc(e.message)}</div>`; return; }
    root.innerHTML = `<h1>Kết quả lao động – vệ sinh</h1>
      <div class="row between noprint" style="margin-bottom:10px"><div class="seg"><button data-hk="1" class="${st.hk === 1 ? 'on' : ''}">Học kỳ I</button><button data-hk="2" class="${st.hk === 2 ? 'on' : ''}">Học kỳ II</button></div><button class="btn sec sm" id="in">🖨 In</button></div>
      <p class="muted small">Xếp hạng theo số lần bị ghi về vệ sinh, bảo vệ CSVC, gồm biên bản kiểm tra và lỗi ghi ngoài biên bản (bảng nề nếp, nhập tay): càng nhiều lần càng xếp cuối. Xếp hạng trong khối (đồng hạng nhận cùng số).</p>
      ${[10, 11, 12].map((k) => `<h3>Khối ${k}</h3>${bang([{ t: 'Hạng', k: (x) => hangHtml(x.hang), num: true }, { t: 'Lớp', k: (x) => `<b>${esc(x.ten)}</b>` }, { t: 'Số lần bị ghi', k: oLan, num: true }],
        kq.ds.filter((x) => x.khoi === k).sort((a, b) => (a.hang ?? 99) - (b.hang ?? 99) || a.ten.localeCompare(b.ten, 'vi', { numeric: true })))}`).join('')}`;
    root.querySelectorAll('img[data-xem]').forEach((im) => im.addEventListener('click', () => xemAnhTo(im.dataset.xem, im.alt)));
    root.querySelectorAll('[data-hk]').forEach((b) => b.addEventListener('click', () => { st.hk = Number(b.dataset.hk); tai(); }));
    root.querySelector('#in').addEventListener('click', () => window.print());
  }
  await tai();
}
