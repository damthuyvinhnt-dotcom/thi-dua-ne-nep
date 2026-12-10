// GIAO CÁN SỰ + NHẬP THAY CÁC LỚP (chỉ admin) — 1.71.12: chuyển từ trang Duyệt số liệu các lớp sang Nhập số liệu tuần → tab Học tập (chị yêu cầu 03/12/2026).
import { get, post, del, luuChuoi } from '../api.js';
import { S } from '../app.js';
import { esc, lam, toast, xacNhan, hopThoai, hienKetQuaBiMat, optionsLop, bang } from '../ui.js';

/** Khung "Nhập thay các lớp": chọn lớp → lưu phiên nhập thay → gọi onMo() để trang nhập của lớp hiện ngay bên dưới. */
export function veNhapThay(el, onMo) {
  let dangMo = ''; try { const p = JSON.parse(sessionStorage.getItem('canSuPhien') || 'null'); dangMo = (p && p.thu && (p.lop_id || p.lop)) || ''; } catch { /* bỏ qua */ }
  el.innerHTML = `<div class="card" style="border-left:4px solid var(--warn,#e6a700)"><h2>Nhập thay các lớp <span class="small muted">(chỉ admin)</span></h2>
    <p class="small muted">Dùng khi tuần đó lớp trực tuần không nhập, hoặc lớp nhờ admin nhập giúp: chọn lớp, nhập lỗi – việc tốt – giờ học, <b>Tính phiếu</b>, gửi; báo cáo sẽ chờ duyệt ở mục <b>Duyệt số liệu các lớp</b>. Không cần mã nhập liệu, không bắt buộc ảnh.</p>
    <div class="fgrid"><div><label for="lopThu">Chọn lớp để nhập (chọn xong trang nhập hiện ngay bên dưới)</label><select id="lopThu">${optionsLop(S.lops, dangMo)}</select></div></div></div>`;
  el.querySelector('#lopThu').addEventListener('change', async (e) => {
    const lop = e.target.value;
    if (!lop) { try { sessionStorage.removeItem('canSuPhien'); } catch { /* bỏ qua */ } return onMo(); }
    const d = await lam(e.target, () => post('/can-su/nhap-thu', { lop_id: lop }));
    if (d) { try { sessionStorage.setItem('canSuPhien', JSON.stringify(d)); } catch { /* bỏ qua */ } onMo(); }
  });
}

/** Khung "Cán sự lớp vào nhập": gõ mã học sinh + mã nhập liệu → mở trang nhập học tập & giờ học của lớp em đó (không cần tài khoản). */
export function veDangNhapCs(el, onMo) {
  el.innerHTML = `<div class="card"><h2>Cán sự lớp vào nhập <span class="small muted">(học sinh được giao)</span></h2>
    <p class="small muted">Học sinh nhập <b>mã học sinh</b> (ví dụ 10A1-01 — mã đã gồm tên lớp) và <b>mã nhập liệu</b> 8 ký tự do admin cấp. Vào xong là nhập học tập và giờ học của lớp mình theo từng tuần.</p>
    <form id="fCs" class="fgrid"><div><label for="csMa">Mã học sinh</label><input id="csMa" required maxlength="40" autocomplete="off"></div>
      <div><label for="csMn">Mã nhập liệu</label><input id="csMn" type="password" required maxlength="100" autocomplete="off"></div>
      <div><button class="btn">Vào nhập</button></div></form></div>`;
  el.querySelector('#fCs').addEventListener('submit', async (e) => {
    e.preventDefault();
    const d = await lam(e.submitter, () => post('/can-su/dang-nhap', { ma: el.querySelector('#csMa').value, ma_nhap: el.querySelector('#csMn').value }));
    if (d && d.t) { try { sessionStorage.setItem('canSuPhien', JSON.stringify(d)); } catch { /* bỏ qua */ } onMo(); }
    else if (d && d.chon_lop) toast('Đây là tài khoản admin: dùng khung "Nhập thay các lớp" ở trên', 'bad');
  });
}

export async function veCanSu(el, st) {
  const vt = S.user.vai_tro;
    const lop = st.lopCs;
    el.innerHTML = `<div class="row between" style="flex-wrap:wrap;gap:8px"><h2 style="margin:0">Giao cán sự &amp; cấp mã nhập liệu ${lop ? '· lớp ' + esc(lop) : ''}</h2><button class="btn sec sm" id="capHL">Cấp mã hàng loạt</button></div>
      ${vt !== 'gvcn' ? `<div class="fgrid" style="margin-bottom:10px"><div><label for="lopCs">Lớp</label><select id="lopCs">${optionsLop(S.lops, lop)}</select></div></div>` : ''}
      <div id="csDs">${lop ? '<p class="muted">Đang tải…</p>' : '<p class="muted small">Chọn lớp để xem và giao cán sự.</p>'}</div>`;
    el.querySelector('#lopCs')?.addEventListener('change', (e) => { st.lopCs = e.target.value; veCanSu(el, st); });
    el.querySelector('#capHL').addEventListener('click', async () => {
      const ok = await hopThoai(`<h3 style="margin-top:0">Cấp mã nhập liệu hàng loạt</h3>
        <p class="small muted">Mỗi lớp được giao đủ số em dưới đây (chọn các em có mã nhỏ nhất đang học). Lớp đã đủ thì bỏ qua; cán sự đã có <b>giữ nguyên mã cũ</b>, không bị cấp lại.</p>
        <div class="fgrid"><div><label for="hlPv">Phạm vi</label><select id="hlPv"><option value="0">Cả trường</option><option value="10">Khối 10</option><option value="11">Khối 11</option><option value="12">Khối 12</option></select></div>
        <div><label for="hlSo">Số cán sự mỗi lớp</label><select id="hlSo"><option selected>1</option></select></div></div>
        <div class="row" style="justify-content:flex-end;margin-top:12px"><button class="btn ghost" data-dong="no">Huỷ</button><button class="btn" data-dong="ok">Cấp mã</button></div>`, { onMo: (m) => { window.__hl = m; } });
      if (!ok) return;
      const m = window.__hl; const khoi = Number(m.querySelector('#hlPv').value); const soEm = Number(m.querySelector('#hlSo').value);
      const r = await lam(null, () => post('/can-su/cap-hang-loat', { khoi, so_em: soEm }));
      if (!r) return;
      const bangHtml = r.ds.length ? `<div style="max-height:260px;overflow:auto"><table><thead><tr><th>Lớp</th><th>Mã HS</th><th>Mã nhập liệu</th></tr></thead><tbody>${r.ds.map((d) => `<tr><td>${esc(d.lop)}</td><td class="code">${esc(d.hs_ma)}</td><td class="code">${esc(d.ma_nhap)}</td></tr>`).join('')}</tbody></table></div>` : '<p>Không có em nào cần cấp thêm.</p>';
      await hienKetQuaBiMat('Đã cấp mã nhập liệu hàng loạt', `<p>Cấp mới <b>${r.so_moi}</b> em cho ${r.so_lop - r.lop_da_du} lớp; <b>${r.lop_da_du}</b> lớp đã đủ ${r.so_em} em nên giữ nguyên.${r.lop_thieu_hs.length ? ` <span class="neg">Lớp thiếu học sinh trong danh sách: ${esc(r.lop_thieu_hs.join(', '))}.</span>` : ''}</p>${bangHtml}`, r.so_moi ? r.csv : '', `ma-nhap-lieu-can-su-${khoi || 'ca-truong'}.csv`, luuChuoi);
      veCanSu(el, st);
    });
    if (!lop) return;
    const [ds, hs] = await Promise.all([get(`/can-su?lop_id=${lop}`), get(`/hoc-sinh?lop_id=${lop}`)]);
    el.querySelector('#csDs').innerHTML = `${bang([{ t: 'Mã học sinh', k: (c) => `<span class="code">${esc(c.hs_ma)}</span>` }, { t: 'Giao lúc', k: (c) => esc(c.giao_luc) }, { t: 'Người giao', k: (c) => esc(c.giao_boi_ten || '') },
      { t: '', k: (c) => `<button class="btn sm" data-nhap="${esc(lop)}">Nhập thay lớp này</button> <button class="btn sm sec" data-cap="${esc(c.hs_ma)}">Cấp lại mã</button> <button class="btn sm ghost" data-bo="${esc(c.hs_ma)}">Thôi giao</button>` }], ds, { trong: 'Lớp chưa có cán sự nề nếp.' })}
      ${ds.length ? '<p class="hint">Lớp đã có 1 cán sự. Muốn đổi sang em khác: bấm <b>Thôi giao</b> rồi chọn em mới.</p>' : `      <form id="fGiao" class="fgrid" style="margin-top:10px"><div><label for="hsCs">Giao cho học sinh (theo mã)</label><select id="hsCs" required><option value="">— Chọn mã HS —</option>${hs.filter((h) => h.hoat_dong && !ds.some((c) => c.hs_ma === h.ma)).map((h) => `<option>${esc(h.ma)}</option>`).join('')}</select></div>
        <div><button class="btn">Giao & cấp mã nhập liệu</button></div></form>`}
      <div class="hint">Mỗi lớp chỉ cần giao <b>1 em</b>. Mã nhập liệu (8 ký tự) chỉ hiện <b>một lần</b>: quản trị viên chép đưa riêng cho em. Quên mã → bấm "Cấp lại mã" (mã cũ hết hiệu lực).</div>`;
    const hienMa = (r) => hienKetQuaBiMat('Mã nhập liệu của cán sự', `<p>Học sinh <b class="code">${esc(r.hs_ma)}</b> (lớp ${esc(r.lop_id)}) đăng nhập ở mục <b>Lớp nhập số liệu (cán sự)</b> bằng:</p><p style="font-size:1.3rem">Mã HS: <b class="code">${esc(r.hs_ma)}</b> · Mã nhập liệu: <b class="code">${esc(r.ma_nhap)}</b></p>`,
      `﻿Mã học sinh,Lớp,Mã nhập liệu\r\n${r.hs_ma},${r.lop_id},${r.ma_nhap}`, `ma-nhap-lieu-${r.hs_ma}.csv`, luuChuoi);
    el.querySelector('#fGiao')?.addEventListener('submit', async (e) => {
      e.preventDefault();
      const r = await lam(e.submitter, () => post('/can-su', { hs_ma: el.querySelector('#hsCs').value }));
      if (r) { await hienMa(r); veCanSu(el, st); }
    });
    el.querySelectorAll('[data-nhap]').forEach((b) => b.addEventListener('click', async () => {
      const d = await lam(b, () => post('/can-su/nhap-thu', { lop_id: b.dataset.nhap }));
      if (d) { try { sessionStorage.setItem('canSuPhien', JSON.stringify(d)); } catch { /* bỏ qua */ } st.onNhap?.(); }
    }));
    el.querySelectorAll('[data-cap]').forEach((b) => b.addEventListener('click', async () => {
      if (!(await xacNhan(`Cấp mã nhập liệu mới cho ${b.dataset.cap}? Mã cũ sẽ hết hiệu lực.`, 'Cấp lại'))) return;
      const r = await lam(b, () => post('/can-su', { hs_ma: b.dataset.cap })); if (r) await hienMa(r);
    }));
    el.querySelectorAll('[data-bo]').forEach((b) => b.addEventListener('click', async () => {
      if (await xacNhan(`Thôi giao nhiệm vụ cho ${b.dataset.bo}? Báo cáo em đã gửi vẫn được giữ.`, 'Thôi giao')) { await lam(b, () => del(`/can-su/${encodeURIComponent(b.dataset.bo)}`), 'Đã thôi giao'); veCanSu(el, st); }
    }));
  }

