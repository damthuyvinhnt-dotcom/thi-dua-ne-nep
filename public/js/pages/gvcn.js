// THI ĐUA GIÁO VIÊN CHỦ NHIỆM: 100 điểm gốc/học kỳ, mục tự động + mục nhập tay, xếp thứ và quy đổi điểm.
import { get, post, put, del, taiVe } from '../api.js';
import { S } from '../app.js';
import { xemAnh } from './_anh.js';
import { esc, so, lam, xacNhan, ngayVN, homNay, optionsLop, giaTri, tabs, hangHtml, dau, bang, pill } from '../ui.js';

const KQ = { nhat: 'Giải nhất', nhi: 'Giải nhì', ba: 'Giải ba', kk: 'Giải tư', nam: 'Giải năm', tren_tb: 'Trên trung bình khối', xung_phong: 'Xung phong gửi bài' };

export async function render(root) {
  const vt = S.user.vai_tro;
  const coNhap = ['admin', 'bgh', 'bch'].includes(vt);
  const st = { tab: 'bang', hk: 1 };
  root.innerHTML = `<h1>Thi đua giáo viên chủ nhiệm</h1><div class="row between"><div id="tb"></div><div class="seg" style="margin-bottom:14px"><button data-hk="1">Học kỳ I</button><button data-hk="2">Học kỳ II</button></div></div><div id="nd"></div>`;
  const nd = root.querySelector('#nd');
  const veTabs = () => {
    root.querySelector('#tb').innerHTML = tabs([['bang', vt === 'gvcn' ? 'Điểm của lớp em' : 'Bảng xếp loại'], ...(coNhap ? [['nhap', 'Nhập điểm theo tiêu chí']] : []), ['tc', 'Tiêu chí']], st.tab);
    root.querySelectorAll('.tab').forEach((b) => b.addEventListener('click', () => { st.tab = b.dataset.tab; veTabs(); tai(); }));
    root.querySelectorAll('[data-hk]').forEach((b) => { b.classList.toggle('on', Number(b.dataset.hk) === st.hk); b.onclick = () => { st.hk = Number(b.dataset.hk); veTabs(); tai(); }; });
  };
  const tai = () => ({ bang: veBang, nhap: veNhap, tc: veTieuChi })[st.tab]().catch((e) => { nd.innerHTML = `<div class="note bad">${esc(e.message)}</div>`; });

  async function veBang() {
    const hk = st.hk; const kq = await get(`/tong-hop/gvcn/${hk}`);
    if (st.tab !== 'bang' || st.hk !== hk) return; // 1.103.0: đã sang tab / học kỳ khác trong lúc tải thì không vẽ đè
    const ds = [...kq.ds].sort((a, b) => a.hang - b.hang || a.ten.localeCompare(b.ten, 'vi', { numeric: true }));
    nd.innerHTML = `${vt !== 'gvcn' ? `<div class="row noprint" style="justify-content:flex-end;margin-bottom:10px"><button class="btn sec sm" id="xu">⬇ Xuất Excel (CSV)</button><button class="btn sec sm" id="in">🖨 In</button></div>` : ''}
      <div class="note small">Công thức: <b>100 điểm gốc + điểm cộng − điểm trừ</b>. Nếu ≥ 100 điểm và không vi phạm mục I.1, I.3, II.1 thì được quy đổi theo thứ hạng toàn trường: hạng 1–10 → ${S.cfg.quy_doi_gvcn[0].diem}, 11–20 → ${S.cfg.quy_doi_gvcn[1].diem}, 21–25 → ${S.cfg.quy_doi_gvcn[2].diem}, 26–30 → ${S.cfg.quy_doi_gvcn[3].diem}, 31–33 → ${S.cfg.quy_doi_gvcn[4].diem}.</div>
      ${bang([{ t: 'Hạng', k: (x) => hangHtml(x.hang), num: true }, { t: 'Lớp', k: (x) => `<b>${esc(x.ten)}</b>` }, { t: 'GVCN', k: (x) => esc(x.gvcn || '—') },
    { t: 'Tổng điểm', k: (x) => `<b>${so(x.tong, 1)}</b>`, num: true }, { t: 'Quy đổi', k: (x) => `<b>${so(x.quy_doi, 1)}</b>${x.ly_do_quy_doi ? `<div class="small muted">${esc(x.ly_do_quy_doi)}</div>` : ''}`, num: true },
    { t: 'Chi tiết', k: (x) => `<details><summary>${x.chi_tiet.length} khoản</summary><ul class="small" style="margin:6px 0;padding-left:1.1em">${x.chi_tiet.map((c) => `<li>${esc(c.ten)}${c.ghi_chu ? ' – ' + esc(c.ghi_chu) : ''}: ${dau(c.diem)}${c.tu_dong ? ' <span class="pill ok">tự động</span>' : ''}</li>`).join('') || '<li>Chưa có khoản nào</li>'}</ul></details>` }], ds)}`;
    nd.querySelectorAll('[data-anh]').forEach((b) => b.addEventListener('click', () => xemAnh(b.dataset.anh)));
    nd.querySelector('#in')?.addEventListener('click', () => window.print());
    nd.querySelector('#xu')?.addEventListener('click', (e) => lam(e.target, () => taiVe(`/xuat/gvcn/${st.hk}`, `thi-dua-gvcn-hk${st.hk}.csv`)));
  }

  async function veNhap() {
    const duoc = (t) => vt === 'admin' || ((t.theo_doi === 'BGH' || t.theo_doi === 'Chuyên môn') && vt === 'bgh') || ((t.theo_doi === 'Đoàn trường' || t.theo_doi === 'Ban LĐ') && vt === 'bch');
    const tc = S.tc.filter((t) => t.hoat_dong && !t.tu_dong && duoc(t));
    const muc = [...new Set(tc.map((t) => t.muc))];
    nd.innerHTML = `<div class="card"><h2 id="tdGhi">Ghi điểm theo tiêu chí</h2>
      <p class="small muted">Bạn chỉ thấy các tiêu chí thuộc phần mình theo dõi (${vt === 'bgh' ? 'BGH, Chuyên môn' : vt === 'bch' ? 'Đoàn trường, Ban Lao động' : 'tất cả'}). Các mục có công thức (hội thi, lao động, chất lượng thi, thứ tự lớp) hệ thống tự tính.</p>
      <form id="f"><div class="fgrid"><div><label>Lớp</label><select name="lop_id" required>${optionsLop(S.lops)}</select></div>
        <div class="full" style="grid-column:span 2"><label>Tiêu chí</label><select name="ma_tieu_chi" required><option value="">— Chọn tiêu chí —</option>${muc.map((m) => `<optgroup label="${esc(m)}">${tc.filter((t) => t.muc === m).map((t) => `<option value="${t.ma}">${t.ma} · ${esc(t.ten)} (${t.diem > 0 ? '+' : ''}${t.diem} đ)</option>`).join('')}</optgroup>`).join('')}</select></div>
        <div><label>Số lần</label><input name="so_lan" type="number" min="0.5" step="0.5" value="1"></div><div><label>Ngày</label><input name="ngay" type="date" value="${homNay()}" required></div>
        <div class="full"><label>Ghi chú</label><input name="ghi_chu" maxlength="300"></div><div class="row"><button class="btn" id="nutGhi">Ghi điểm</button><button class="btn ghost" type="button" id="huySua" style="display:none">Huỷ sửa</button></div></div></form></div>
      <div class="card"><h2>Đã ghi – học kỳ ${st.hk}</h2><div class="row" style="margin-bottom:8px"><select id="loc" style="max-width:200px">${optionsLop(S.lops)}</select></div><div id="ds"></div></div>`;
    const f = nd.querySelector('#f');
    // 1.103.0: nút Sửa đưa dòng đã ghi lên chính khung này; dangSua = dòng đang sửa (null = ghi mới)
    let dangSua = null;
    const cheDo = (x) => {
      dangSua = x; f.querySelector('option[data-tam]')?.remove();
      if (x && ![...f.ma_tieu_chi.options].some((o) => o.value === x.ma_tieu_chi)) f.ma_tieu_chi.insertAdjacentHTML('beforeend', `<option data-tam value="${esc(x.ma_tieu_chi)}">${esc(x.ma_tieu_chi)} · ${esc(x.ten)}</option>`); // tiêu chí nay đã tắt
      f.lop_id.value = x ? x.lop_id : ''; f.ma_tieu_chi.value = x ? x.ma_tieu_chi : ''; f.so_lan.value = x ? x.so_lan : 1; f.ngay.value = x ? x.ngay : homNay(); f.ghi_chu.value = x ? x.ghi_chu || '' : '';
      nd.querySelector('#tdGhi').textContent = x ? `Sửa dòng đã ghi: lớp ${x.lop_id} · ${x.ma_tieu_chi} · ${ngayVN(x.ngay)}` : 'Ghi điểm theo tiêu chí';
      nd.querySelector('#nutGhi').textContent = x ? 'Lưu sửa' : 'Ghi điểm'; nd.querySelector('#huySua').style.display = x ? '' : 'none';
      f.closest('.card').style.outline = x ? '3px solid #f5c518' : '';
    };
    nd.querySelector('#huySua').addEventListener('click', () => cheDo(null));
    f.addEventListener('submit', async (e) => {
      e.preventDefault();
      const sua = dangSua; const v = { ...giaTri(f), so_lan: Number(f.so_lan.value), hoc_ky: st.hk };
      const goi = (them) => (sua ? put(`/gvcn-ghi/${sua.id}`, { ...v, ...them }) : post('/gvcn-ghi', { ...v, ...them }));
      const r = await lam(nd.querySelector('#nutGhi'), async () => {
        try { return await goi({}); } catch (loi) {
          if (loi.hoi !== 'trung_gvcn') throw loi;
          if (await xacNhan(loi.message, sua ? 'Lần khác, vẫn lưu' : 'Lần khác, vẫn ghi')) return goi({ cho_phep_trung: true });
          throw new Error(sua ? 'Chưa lưu sửa.' : 'Chưa ghi thêm.');
        }
      }, sua ? 'Đã lưu sửa' : 'Đã ghi điểm');
      if (r) { if (sua) cheDo(null); else { f.ghi_chu.value = ''; f.ma_tieu_chi.value = ''; } ds(); }
    });
    const loc = nd.querySelector('#loc'); loc.addEventListener('change', ds);
    async function ds() {
      const oDs = nd.querySelector('#ds'); if (!oDs) return; const lopLoc = loc.value;
      const d = await get(`/gvcn-ghi?hoc_ky=${st.hk}${lopLoc ? '&lop_id=' + lopLoc : ''}`);
      if (!oDs.isConnected || loc.value !== lopLoc) return;
      oDs.innerHTML = bang([{ t: 'Ngày', k: (x) => ngayVN(x.ngay) }, { t: 'Lớp', k: 'lop_id' }, { t: 'Tiêu chí', k: (x) => `${x.ma_tieu_chi} · ${esc(x.ten)}${x.ghi_chu ? `<div class="small muted">${esc(x.ghi_chu)}</div>` : ''}` },
        { t: 'Lần', k: 'so_lan', num: true }, { t: 'Điểm', k: (x) => dau(x.diem_don * x.so_lan), num: true }, { t: 'Theo dõi', k: (x) => pill(x.theo_doi, 'gray') },
        { t: '', k: (x) => (duoc(x) ? `<button class="btn sm ghost" data-sua="${x.id}">Sửa</button> <button class="btn sm ghost" data-x="${x.id}">Xoá</button>` : '') }], d, { trong: 'Chưa có dòng nào.' });
      nd.querySelectorAll('[data-x]').forEach((b) => b.addEventListener('click', async () => { if (await xacNhan('Xoá dòng điểm này?', 'Xoá')) { await lam(b, () => del(`/gvcn-ghi/${b.dataset.x}`), 'Đã xoá'); if (dangSua && String(dangSua.id) === b.dataset.x) cheDo(null); ds(); } }));
      nd.querySelectorAll('[data-sua]').forEach((b) => b.addEventListener('click', () => { cheDo(d.find((x) => String(x.id) === b.dataset.sua)); f.scrollIntoView({ block: 'center', behavior: 'smooth' }); f.ma_tieu_chi.focus({ preventScroll: true }); }));
    }
    ds();
  }

  async function veTieuChi() {
    const muc = [...new Set(S.tc.map((t) => t.muc))];
    nd.innerHTML = `<div class="note small">Tiêu chí đánh giá xếp loại thi đua GVCN năm học ${esc(S.cfg.nam_hoc)} (nhập theo QĐ 174/QĐ-THPT NT). Tính 100 điểm theo học kỳ. Quản trị viên sửa điểm ở mục Cấu hình & danh mục.</div>` +
      muc.map((m) => `<h3>${esc(m)}</h3>${bang([{ t: 'Mã', k: 'ma' }, { t: 'Nội dung', k: (t) => esc(t.ten) + (t.tu_dong ? ' <span class="pill ok">tự động</span>' : '') }, { t: 'Điểm', k: (t) => dau(t.diem), num: true }, { t: 'Theo dõi', k: (t) => pill(t.theo_doi, 'gray') }], S.tc.filter((t) => t.muc === m))}`).join('');
  }

  veTabs(); await tai();
}
