// ẢNH MINH CHỨNG TIÊU CHUẨN 2 (1.93.0): ảnh nhỏ cạnh dấu Đạt / Chưa đạt ở trang Lớp tiên tiến, bấm để xem và thêm ảnh.
// Tách riêng để lỗi ở phần ảnh không ảnh hưởng bảng xét danh hiệu.
import { get, post, del } from '../api.js';
import { thuNhoAnh } from './_anh.js';
import { esc, lam, toast, hopThoai, xemAnhTo } from '../ui.js';

const GOC = { rieng: '/api/danh-hieu/minh-chung/', so: '/api/bao-cao-lop/anh/', ky_thi: '/api/vi-pham-thi/anh/' };
const url = (a) => (a.nguon === 'ne_nep' ? `/api/nen-nep/anh/${a.id}/tep` : GOC[a.nguon] + a.id);
const nhan = (a) => (a.nguon === 'ne_nep' ? `Bảng tổng hợp nề nếp · tuần ${a.so_tuan}` : a.nguon === 'so' ? `Ảnh sổ của lớp · tuần ${a.so_tuan}` : a.nguon === 'ky_thi' ? `Biên bản ${a.ky_thi}` : a.ghi_chu || 'Ảnh minh chứng');
const phu = (a) => (a.nguon === 'ne_nep' ? 'Ảnh chung của khối, gồm nhiều lớp' : a.nguon === 'so' ? a.loi.join('; ') : a.nguon === 'ky_thi' ? 'Ảnh chung của kỳ thi, có thể gồm nhiều lớp' : `${a.nguoi_tai ? a.nguoi_tai + ' · ' : ''}${String(a.luc || '').slice(0, 10).split('-').reverse().join('/')}`);

/** Danh sách ảnh của học kỳ; lỗi thì trả null (bảng vẫn hiện như thường, chỉ không có ảnh). */
export const taiMinhChung = (hk) => get(`/danh-hieu/minh-chung?hoc_ky=${hk}`).catch(() => null);

/** Lý do ngắn dưới dấu ✘ (VD «Điện thoại: tuần 7, tuần 15»); không có tên học sinh. */
export function lyDoNgan(mc, lopId) {
  const m = new Map(); for (const x of mc?.ly_do?.[lopId] || []) { const c = m.get(x.ngan) || new Map(); const k = c.get(x.khi) || { so: 0, dv: x.dv }; k.so += x.so; c.set(x.khi, k); m.set(x.ngan, c); }
  return m.size ? `<div class="mc-ly">${[...m].map(([t, c]) => `<div><b>${esc(t)}:</b> ${[...c].map(([k, v]) => `${esc(k)}${v.so > 1 ? ` (${v.so} ${v.dv})` : ''}`).join(', ')}</div>`).join('')}</div>` : '';
}

/** Phần HTML đặt cạnh dấu ✔/✘ của cột 2. */
export function nutMinhChung(mc, lopId, ten) {
  if (!mc) return '';
  const ds = mc.lop[lopId] || [];
  if (ds.length) return `<button type="button" class="mc-nut" data-mc="${esc(lopId)}" title="Xem ${ds.length} ảnh minh chứng" aria-label="Xem ${ds.length} ảnh minh chứng tiêu chuẩn 2 lớp ${esc(ten)}"><img src="${url(ds[0])}" alt="" loading="lazy" data-khong-xoay><b>${ds.length}</b></button>`;
  return mc.them_duoc ? `<button type="button" class="mc-nut trong" data-mc="${esc(lopId)}" title="Thêm ảnh minh chứng" aria-label="Thêm ảnh minh chứng tiêu chuẩn 2 lớp ${esc(ten)}">📷</button>` : '';
}

/** Hộp xem / thêm / xoá ảnh của một lớp. onDoi(mc) được gọi khi danh sách ảnh thay đổi. */
export function moMinhChung({ mc, hk, lop, tieuChuan, onDoi }) {
  let chon = []; const boChon = () => { chon.forEach((c) => URL.revokeObjectURL(c.url)); chon = []; };
  const than = () => {
    const ds = mc.lop[lop.lop_id] || []; const con = mc.toi_da - ds.filter((a) => a.nguon === 'rieng').length;
    return `<h3 style="margin-top:0">Minh chứng tiêu chuẩn 2 · lớp ${esc(lop.ten)} · học kỳ ${hk}</h3>
      <p class="small">${tieuChuan.dat ? '<span class="pos">✔ Đạt</span>' : '<span class="neg">✘ Chưa đạt</span>'} — ${esc(tieuChuan.chi_tiet)}</p>
      ${(mc.ly_do?.[lop.lop_id] || []).length ? `<ul class="small mc-ct">${mc.ly_do[lop.lop_id].map((x) => `<li><b>${esc(x.loi)}</b> — ${esc(x.khi)}${x.ngay ? `, ngày ${x.ngay.split('-').reverse().join('/')}` : ''} · ${x.so} ${x.dv} · nguồn: ${esc(x.nguon)}</li>`).join('')}</ul>` : ''}
      <div class="mc-ds">${ds.map((a, i) => `<figure><img src="${url(a)}" data-xem="${i}" alt="${esc(nhan(a))}" title="Bấm để xem to" tabindex="0" role="button" loading="lazy"><figcaption><b>${esc(nhan(a))}</b><div class="small muted">${esc(phu(a))}</div>${mc.them_duoc && a.nguon === 'rieng' ? `<button type="button" class="btn sm ghost" data-xoa="${a.id}">Xoá ảnh</button>` : ''}</figcaption></figure>`).join('') || '<span class="muted small">Chưa có ảnh minh chứng.</span>'}</div>
      ${mc.them_duoc ? `<div class="mc-them"><b>Thêm ảnh</b> <span class="small muted">${con > 0 ? `(còn thêm được ${con} ảnh)` : `(đã đủ ${mc.toi_da} ảnh, xoá bớt để thêm)`}</span>
        ${con > 0 ? `<div class="row" style="gap:8px;flex-wrap:wrap;margin:8px 0"><label class="btn sm sec">🖼️ Chọn ảnh<input type="file" accept="image/*" multiple hidden data-tep></label><label class="btn sm sec">📷 Chụp ảnh<input type="file" accept="image/*" capture="environment" hidden data-tep></label></div>
        <div class="mc-ds" data-truoc></div>
        <div data-luu hidden><label for="mcGc">Ghi chú (không bắt buộc)</label><input id="mcGc" maxlength="200" placeholder="Ví dụ: Biên bản ngày 20/12" autocomplete="off"><button type="button" class="btn" data-nut-luu style="margin-top:8px">💾 Lưu ảnh</button></div>` : ''}
        <p class="hint">Chỉ chọn ảnh của đúng lớp này. Ảnh chỉ để đối chiếu, không làm đổi kết quả xét. Người xem được: quản trị viên, BGH, BCH Đoàn và GVCN của lớp.</p></div>` : ''}
      <div class="row" style="justify-content:flex-end;margin-top:12px"><button type="button" class="btn ghost" data-dong-mc>Đóng</button></div>`;
  };
  return hopThoai('<div data-mc-than></div>', {
    rong: true,
    onMo: (m, dong) => {
      const o = m.querySelector('[data-mc-than]');
      const ve = () => { o.innerHTML = than(); };
      const taiLai = async () => { const moi = await taiMinhChung(hk); if (moi) { mc = moi; onDoi(mc); } ve(); };
      const veTruoc = () => {
        o.querySelector('[data-truoc]').innerHTML = chon.map((c, i) => `<figure><img src="${c.url}" alt="Ảnh vừa chọn ${i + 1}"><figcaption><button type="button" class="btn sm ghost" data-bo="${i}">✕ Bỏ</button></figcaption></figure>`).join('');
        o.querySelector('[data-luu]').hidden = !chon.length; o.querySelector('[data-nut-luu]').textContent = `💾 Lưu ${chon.length} ảnh`;
      };
      o.addEventListener('change', (e) => {
        if (!e.target.matches('[data-tep]')) return;
        const con = mc.toi_da - (mc.lop[lop.lop_id] || []).filter((a) => a.nguon === 'rieng').length - chon.length;
        const f = [...e.target.files]; e.target.value = '';
        if (f.length > con) toast(`Chỉ thêm được ${Math.max(0, con)} ảnh nữa`, 'bad');
        chon.push(...f.slice(0, Math.max(0, con)).map((t) => ({ f: t, url: URL.createObjectURL(t) }))); veTruoc();
      });
      o.addEventListener('keydown', (e) => { if (e.key === 'Enter' && e.target.dataset.xem) e.target.click(); });
      o.addEventListener('click', async (e) => {
        const t = e.target;
        if (t.closest('[data-dong-mc]')) { boChon(); dong(null); return; }
        if (t.dataset.xem) { const a = mc.lop[lop.lop_id][Number(t.dataset.xem)]; xemAnhTo(url(a), `Lớp ${lop.ten} · ${nhan(a)}`); return; }
        if (t.dataset.bo) { const [c] = chon.splice(Number(t.dataset.bo), 1); URL.revokeObjectURL(c.url); veTruoc(); return; }
        if (t.dataset.xoa) { // bấm hai lần để xoá: hộp xác nhận chung sẽ đóng mất hộp này
          if (!t.dataset.chac) { t.dataset.chac = '1'; t.textContent = 'Bấm lần nữa để xoá'; t.classList.add('bad'); t.classList.remove('ghost'); return; }
          if (await lam(t, () => del(`/danh-hieu/minh-chung/${t.dataset.xoa}`), 'Đã xoá ảnh') !== undefined) await taiLai();
          return;
        }
        if (t.matches('[data-nut-luu]')) {
          const ghiChu = o.querySelector('#mcGc').value; let n = 0;
          await lam(t, async () => { while (chon.length) { const { b64 } = await thuNhoAnh(chon[0].f); await post('/danh-hieu/minh-chung', { hoc_ky: hk, lop_id: lop.lop_id, anh: b64, ghi_chu: ghiChu }); URL.revokeObjectURL(chon.shift().url); n++; } }, null);
          if (n) toast(`Đã lưu ${n} ảnh`, 'ok');
          const dang = chon.length; await taiLai();
          if (dang && o.querySelector('[data-truoc]')) veTruoc(); // ảnh gửi chưa được vẫn giữ để bấm lại
        }
      });
      ve();
    },
  });
}
