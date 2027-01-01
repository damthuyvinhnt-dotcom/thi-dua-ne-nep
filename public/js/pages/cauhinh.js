// CẤU HÌNH & DANH MỤC (quản trị viên): lớp, hằng số thi đua, bảng điểm lỗi, tiêu chí GVCN. Mọi con số đều sửa được khi nhà trường đổi quy định.
import { api, get, post, put, del } from '../api.js';
import { S, napNoiBo } from '../app.js';
import { esc, lam, toast, tabs, bang, pill, xacNhan } from '../ui.js';

const HANG_SO = [
  ['diem_goc', 'Điểm gốc nề nếp / học tập mỗi tuần'], ['he_so_dai_tra', 'Hệ số học tập – lớp đại trà'], ['he_so_lop_chon', 'Hệ số học tập – lớp chọn'], ['nhan_hoc_tap', 'Nhân điểm học tập khi cộng vào tổng tuần'],
  ['diem_goc_ld', 'Điểm gốc lao động – vệ sinh'], ['top_tien_tien', 'Lớp tiên tiến: xếp hạng tối đa trong khối'], ['hk_tot_min', 'Tiên tiến: % hạnh kiểm Tốt tối thiểu'],
  ['hl_a_min', 'Tiên tiến: % HL Giỏi+Khá tối thiểu – nhóm A'], ['hl_b_min', 'Tiên tiến: % HL Giỏi+Khá tối thiểu – nhóm B'],
  ['xung_phong', 'Điểm lớp xung phong tổ chức / gửi bài'], ['khong_tham_gia', 'Điểm lớp không tham gia / đối phó (số âm)'],
  ['moc_hang_gvcn', 'GVCN: hạng chuẩn cho 0 điểm'], ['buoc_hang_gvcn', 'GVCN: điểm mỗi bậc tăng/giảm'], ['tien_bac_chat_luong', 'GVCN: điểm mỗi bậc tiến bộ chất lượng thi'],
  ['nguong_muon_phe_binh', 'Đi muộn/tháng → Phê bình (từ … lần)'], ['nguong_muon_kiem_diem', 'Đi muộn/tháng → Tự kiểm điểm (trên … lần)'], ['nguong_nghi_kp_phe_binh', 'Nghỉ không phép/tháng → Phê bình (từ … buổi)'],
];

export async function render(root) {
  const st = { tab: 'hs' };
  root.innerHTML = '<h1>Cấu hình & danh mục</h1><div id="tb"></div><div id="nd"></div>';
  const nd = root.querySelector('#nd');
  const veTabs = () => {
    root.querySelector('#tb').innerHTML = tabs([['hs', 'Hằng số thi đua'], ['lop', 'Lớp học'], ['loi', 'Điểm lỗi nề nếp & học tập'], ['gvcn', 'Tiêu chí GVCN']], st.tab);
    root.querySelectorAll('.tab').forEach((b) => b.addEventListener('click', () => { st.tab = b.dataset.tab; veTabs(); tai(); }));
  };
  const tai = () => ({ hs: veHs, lop: veLop, loi: veLoi, gvcn: veGvcn })[st.tab]().catch((e) => { nd.innerHTML = `<div class="note bad">${esc(e.message)}</div>`; });

  async function veHs() {
    const c = S.cfg;
    const bangGiai = (k, nhan) => `<h3>${nhan}</h3><div class="grid g4">${['nhat', 'nhi', 'ba', 'kk', 'nam', 'tren_tb'].map((g) => `<div><label>${{ nhat: 'Nhất', nhi: 'Nhì', ba: 'Ba', kk: 'Tư', nam: 'Năm', tren_tb: 'Trên TB khối' }[g]}</label><input name="${k}.${g}" type="number" step="0.5" value="${c[k][g] ?? (g === 'nam' ? (k === 'giai_lop' ? 3 : 0.5) : '')}"></div>`).join('')}</div>`;
    nd.innerHTML = `<form id="f" class="card"><h2>Thông tin chung</h2><div class="fgrid"><div><label>Tên trường</label><input name="truong" value="${esc(c.truong)}"></div><div><label>Năm học</label><input name="nam_hoc" value="${esc(c.nam_hoc)}"></div></div>
      <h3>Hạn nhập và hạn duyệt hằng tuần</h3><div class="fgrid">
        <div><label>Ngày hạn nhập</label><select name="han_nhap_thu">${[2, 3, 4, 5, 6, 7, 8].map((t) => `<option value="${t}" ${Number(c.han_nhap_thu ?? 6) === t ? 'selected' : ''}>${t === 8 ? 'Chủ nhật' : 'Thứ ' + ['', '', 'Hai', 'Ba', 'Tư', 'Năm', 'Sáu', 'Bảy'][t]}</option>`).join('')}</select></div>
        <div><label>Giờ hạn nhập (học tập của các lớp, nề nếp của lớp trực)</label><input name="han_nhap_gio" type="time" value="${esc(c.han_nhap_gio || '17:00')}"></div>
        <div><label>Ngày hạn duyệt</label><select name="han_duyet_thu">${[2, 3, 4, 5, 6, 7, 8, 9].map((t) => `<option value="${t}" ${(Number(c.han_duyet_thu) || Number(c.han_nhap_thu ?? 6)) === t ? 'selected' : ''}>${t === 8 ? 'Chủ nhật' : t === 9 ? 'Thứ Hai tuần sau' : 'Thứ ' + ['', '', 'Hai', 'Ba', 'Tư', 'Năm', 'Sáu', 'Bảy'][t]}</option>`).join('')}</select></div>
        <div><label>Giờ hạn duyệt thi đua (đồng chí được giao duyệt)</label><input name="han_duyet_gio" type="time" value="${esc(c.han_duyet_gio || '21:00')}"></div></div>
      <div class="hint">Quá giờ hạn nhập: cán sự các lớp và lớp trực không sửa được nữa (lớp bị trả lại được sửa đến giờ hạn duyệt); BCH Đoàn và quản trị viên vẫn sửa được. Quá hạn duyệt: lớp trực tuần không duyệt được nữa, báo BCH Đoàn. Muốn hết cả ngày thì đặt giờ 23:59.</div>
      <h3>Hằng số</h3><div class="fgrid">${HANG_SO.map(([k, t]) => `<div><label>${t}</label><input name="${k}" type="number" step="any" value="${c[k]}"></div>`).join('')}</div>
      ${bangGiai('giai_lop', 'Điểm cộng giải của LỚP (mỗi nội dung / học kỳ)')}${bangGiai('giai_gvcn', 'Điểm cộng giải của GVCN')}
      <h3>Quy đổi điểm GVCN theo thứ hạng toàn trường (đủ điều kiện)</h3><div class="grid g4">${c.quy_doi_gvcn.map((b, i) => `<div><label>Đến hạng</label><input name="qd${i}.den" type="number" value="${b.den}"><label style="margin-top:6px">Quy đổi thành điểm</label><input name="qd${i}.diem" type="number" step="any" value="${b.diem}"></div>`).join('')}</div>
      <div class="note warn small" style="margin-top:14px">Đổi hằng số sẽ làm điểm <b>tính lại ngay cho mọi tuần</b> (kể cả tuần đã công bố). Chỉ đổi khi nhà trường ban hành quy định mới; nên tạo bản sao lưu trước.</div>
      <div style="margin-top:10px"><button class="btn">Lưu cấu hình</button></div></form>`;
    nd.querySelector('#f').addEventListener('submit', async (e) => {
      e.preventDefault();
      const f = e.target; const v = (n) => f.elements[n].value;
      const body = { truong: v('truong'), nam_hoc: v('nam_hoc'), han_nhap_thu: v('han_nhap_thu'), han_nhap_gio: v('han_nhap_gio'), han_duyet_thu: v('han_duyet_thu'), han_duyet_gio: v('han_duyet_gio') };
      for (const [k] of HANG_SO) body[k] = v(k);
      for (const k of ['giai_lop', 'giai_gvcn']) { body[k] = {}; for (const g of ['nhat', 'nhi', 'ba', 'kk', 'nam', 'tren_tb']) body[k][g] = v(`${k}.${g}`); }
      body.quy_doi_gvcn = c.quy_doi_gvcn.map((_, i) => ({ den: v(`qd${i}.den`), diem: v(`qd${i}.diem`) }));
      const r = await lam(e.submitter, () => put('/cau-hinh', body), 'Đã lưu cấu hình');
      if (r) { await napNoiBo(); document.getElementById('brandTruong').textContent = S.cfg.truong; document.getElementById('brandNam').textContent = `Năm học ${S.cfg.nam_hoc}`; tai(); }
    });
  }

  async function veLop() {
    nd.innerHTML = `<div class="card"><h2>Thêm lớp mới</h2>
      <form id="fThem" class="fgrid" autocomplete="off"><div><label for="tenMoi">Tên lớp</label><input id="tenMoi" name="ten" required maxlength="12" placeholder="Ví dụ: 10A12"></div>
        <div><label for="khoiMoi">Khối</label><select id="khoiMoi" name="khoi"><option>10</option><option>11</option><option>12</option></select></div>
        <div style="align-self:end"><button class="btn">Thêm lớp</button></div></form>
      <p class="small muted">Đổi tên chỉ đổi tên hiển thị; mã học sinh và dữ liệu cũ của lớp giữ nguyên. Sau khi thêm lớp, vào mục <b>Học sinh → Tạo mã cả trường</b> để tạo mã cho lớp mới và <b>Quản trị → Tài khoản</b> để tạo tài khoản GVCN.</p></div>
      <div class="card"><p class="small muted">Nhóm A / B dùng để xét tiêu chuẩn học lực của lớp tiên tiến (A ≥ ${S.cfg.hl_a_min}%, B ≥ ${S.cfg.hl_b_min}% HS Giỏi+Khá). <b>Tiêu chí không nêu lớp nào thuộc nhóm nào, nên cả 3 khối cần nhà trường chọn</b> (chưa chọn thì tiêu chuẩn học lực báo thiếu). Lớp chọn: hệ số học tập ${S.cfg.he_so_lop_chon} (đại trà ${S.cfg.he_so_dai_tra}).</p>
      <div class="tw"><table class="table-in"><thead><tr><th>Lớp</th><th>Nhóm</th><th>Lớp chọn</th><th>GVCN</th><th>Sĩ số</th><th></th></tr></thead><tbody>
      ${S.lops.map((l) => `<tr data-id="${l.id}" data-ten="${esc(l.ten)}"><td><input name="ten" value="${esc(l.ten)}" maxlength="12" style="width:90px;font-weight:700"></td><td><select name="nhom"><option value="">— chưa rõ —</option><option value="A" ${l.nhom === 'A' ? 'selected' : ''}>A</option><option value="B" ${l.nhom === 'B' ? 'selected' : ''}>B</option></select></td>
        <td class="center"><input type="checkbox" name="lop_chon" ${l.lop_chon ? 'checked' : ''}></td><td><input name="gvcn" value="${esc(l.gvcn)}" maxlength="80"></td><td><input name="si_so" type="number" min="0" max="100" value="${l.si_so}" style="width:80px"></td><td style="white-space:nowrap"><button class="btn sm" data-viec="luu">Lưu</button> <button class="btn sm bad" data-viec="xoa">Xoá</button></td></tr>`).join('')}</tbody></table></div></div>`;
    nd.querySelector('#fThem').addEventListener('submit', async (e) => {
      e.preventDefault();
      const r = await lam(e.submitter, () => post('/lop', { ten: e.target.ten.value, khoi: e.target.khoi.value }), 'Đã thêm lớp');
      if (r) { await napNoiBo(); veLop(); }
    });
    nd.querySelectorAll('tr[data-id]').forEach((tr) => {
      const g = (n) => tr.querySelector(`[name=${n}]`);
      tr.querySelector('[data-viec=luu]').addEventListener('click', async (e) => {
        const r = await lam(e.target, async () => {
          if (g('ten').value.trim().toUpperCase().replace(/\s+/g, '') !== tr.dataset.ten) await put(`/lop/${tr.dataset.id}/doi-ten`, { ten: g('ten').value });
          return put(`/lop/${tr.dataset.id}`, { nhom: g('nhom').value, lop_chon: g('lop_chon').checked, gvcn: g('gvcn').value, si_so: Number(g('si_so').value) || 0 });
        }, 'Đã lưu lớp');
        if (r) { await napNoiBo(); veLop(); }
      });
      tr.querySelector('[data-viec=xoa]').addEventListener('click', async () => {
        const d = await get(`/lop/${tr.dataset.id}/du-lieu`).catch((er) => { toast(er.message, 'bad'); });
        if (!d) return;
        const nhap = window.prompt(`XOÁ LỚP ${d.lop}: sẽ mất ${d.so_hs} mã học sinh, ${d.so_ghi_nhan} lượt ghi nhận lỗi/điểm tốt, ${d.so_dong_khac} dòng dữ liệu khác và tài khoản GVCN của lớp.\nHệ thống tự sao lưu trước khi xoá.\n\nĐể xác nhận, gõ đúng tên lớp: ${d.lop}`);
        if (nhap === null) return;
        const r = await lam(null, () => api(`/lop/${tr.dataset.id}`, { method: 'DELETE', body: { xac_nhan: nhap } }), `Đã xoá lớp ${d.lop}`);
        if (r) { await napNoiBo(); veLop(); }
      });
    });
  }

  async function veLoi() {
    const ds = await get('/danh-muc-loi');
    const nhom = { nenep_tru: 'Nề nếp – điểm trừ', nenep_cong: 'Nề nếp – điểm cộng', hoctap_tru: 'Học tập – điểm trừ', hoctap_cong: 'Học tập – điểm cộng' };
    const nhomXem = { ...nhom, nenep_td: 'Nề nếp – chỉ theo dõi (không tính điểm)' }; // 1.113.0: chỉ xem, sửa tên; không thêm mục mới vào nhóm này
    // 1.89.0: khung thêm lỗi / việc tốt mới
    const formThem = `<details class="card" id="themLoi"><summary><b>➕ Thêm lỗi / việc tốt mới</b> <span class="small muted">(khi quy chế thi đua thay đổi hoặc trường khác dùng)</span></summary>
      <form id="fLoi" autocomplete="off" style="margin-top:10px"><div class="fgrid">
        <div><label for="lNhom">Nhóm</label><select id="lNhom" name="nhom" required><option value="">— Chọn —</option>${Object.entries(nhom).map(([k, t]) => `<option value="${k}">${t}</option>`).join('')}</select></div>
        <div class="full"><label for="lTen">Nội dung</label><input id="lTen" name="ten" required maxlength="300" placeholder="Ví dụ: Không đeo thẻ học sinh"></div>
        <div><label for="lDv">Tính theo</label><select id="lDv" name="don_vi"><option value="hs">Từng học sinh (ghi tên / số HS)</option><option value="lop">Cả lớp (mỗi lần)</option></select></div>
        <div><label for="lKieu">Cách tính điểm</label><select id="lKieu" name="kieu"><option value="don">Điểm × số lần (số HS)</option><option value="bac">Theo bậc trong tuần (dưới 5 / 5–10 / từ 11 HS)</option></select></div>
        <div data-k="don"><label for="lDiem">Điểm mỗi lần / mỗi HS</label><input id="lDiem" name="diem" type="number" step="0.5" min="0.5" placeholder="VD 2"></div>
        <div data-k="bac" hidden><label>Dưới 5 HS: điểm mỗi HS</label><input name="b1" type="number" step="0.5" min="0.5"></div>
        <div data-k="bac" hidden><label>5–10 HS: điểm cả lớp</label><input name="b2" type="number" step="0.5" min="0.5"></div>
        <div data-k="bac3" hidden><label>Từ 11 HS: điểm cả lớp</label><input name="b3" type="number" step="0.5" min="0.5"></div>
        <div class="full"><label for="lGc">Ghi chú (không bắt buộc)</label><input id="lGc" name="ghi_chu" maxlength="500" placeholder="VD: 2 điểm/1 HS/1 lần — bổ sung tuần 15"></div>
        <div class="full row" style="gap:16px;flex-wrap:wrap"><label class="chk"><input type="checkbox" name="chi_truc"> Chỉ lớp trực tuần / BCH ghi</label><label class="chk"><input type="checkbox" name="ky_luat"> KL</label><label class="chk"><input type="checkbox" name="dien_thoai"> ĐT</label><label class="chk"><input type="checkbox" name="phap_luat"> PL</label></div>
      </div>
      <div class="note small" style="margin-top:8px">Mục mới chỉ tính điểm từ khi được ghi cho lớp; <b>điểm các tuần đã có không thay đổi</b>. Lỗi nề nếp tính theo học sinh sẽ làm lớp mất điểm cộng "cả tuần không có HS vi phạm" như các lỗi khác. Thêm nhầm mà chưa ghi cho lớp nào thì xoá được; đã ghi rồi thì chỉ tắt (bỏ tích <i>Dùng</i>).<br><b>Nơi nhập mục mới:</b> lỗi nề nếp, việc tốt → trang <i>Nhập số liệu tuần</i> (tab Nề nếp, mục lỗi khác) như các lỗi cũ; lỗi / điểm cộng <b>học tập</b> mới → BCH Đoàn, quản trị nhập ở tab <i>BCH ghi trực tiếp</i>. Bảng tích học tập của cán sự lớp vẫn giữ 9 cột cũ.</div>
      <div style="margin-top:10px"><button class="btn">Thêm mục</button></div></form></details>`;
    nd.innerHTML = formThem + `<div class="note small">Sửa điểm khi nhà trường điều chỉnh. Mục "theo bậc" tính theo tổng số HS trong tuần (dưới 5 HS / 5–10 HS / từ 11 HS). Cột <b>KL</b>: tính vào "HS bị kỷ luật từ cảnh cáo"; <b>ĐT</b>: dùng điện thoại; <b>PL</b>: giao thông/pháp luật bị công an xử lý — 3 cột này phục vụ xét lớp tiên tiến. Cột <b>Trực ghi</b>: lỗi chỉ <b>lớp trực tuần / BCH Đoàn</b> ghi (ở Nhập số liệu tuần), cán sự lớp không thấy và không tự nhập — tránh một lỗi bị ghi hai lần.</div>` +
      Object.entries(nhomXem).filter(([k]) => ds.some((l) => l.nhom === k)).map(([k, t]) => `<h3>${t}</h3><div class="tw"><table class="table-in"><thead><tr><th>Nội dung</th><th>Điểm</th><th>Theo bậc (dưới 5 / 5–10 / từ 11)</th><th>KL</th><th>ĐT</th><th>PL</th><th title="Chỉ lớp trực tuần / BCH ghi">Trực ghi</th><th>Dùng</th><th></th></tr></thead><tbody>
      ${ds.filter((l) => l.nhom === k).map((l) => { const ts = l.tham_so ? JSON.parse(l.tham_so) : null; return `<tr data-ma="${l.ma}" data-kieu="${l.kieu}"><td style="min-width:260px"><input name="ten" value="${esc(l.ten)}"><div class="hint">${esc(l.ghi_chu || '')} · ${l.don_vi === 'lop' ? 'tính theo lớp' : l.don_vi === 'hs' ? 'tính theo HS' : l.don_vi === 'nv' ? 'theo nhiệm vụ' : 'theo giờ'}${l.kieu === 'tu_dong' ? ' · tự động' : ''}</div></td>
        <td><input name="diem" type="number" step="0.5" min="0" value="${l.diem}" style="width:80px"${l.nhom === 'nenep_td' ? ' disabled title="Chỉ theo dõi, không tính điểm"' : ''}></td>
        <td>${ts ? `<div class="row" style="flex-wrap:nowrap"><input name="b1" type="number" step="0.5" min="0" value="${ts.duoi5}" style="width:64px"><input name="b2" type="number" step="0.5" min="0" value="${ts.tu5}" style="width:64px">${l.nhom.endsWith('_tru') ? `<input name="b3" type="number" step="0.5" min="0" value="${ts.tu11 ?? ts.tu5}" style="width:64px">` : ''}</div>` : '—'}</td>
        <td class="center"><input type="checkbox" name="ky_luat" ${l.ky_luat ? 'checked' : ''}></td><td class="center"><input type="checkbox" name="dien_thoai" ${l.dien_thoai ? 'checked' : ''}></td><td class="center"><input type="checkbox" name="phap_luat" ${l.phap_luat ? 'checked' : ''}></td>
        <td class="center">${l.kieu === 'tu_dong' || l.kieu === 'gio' || l.don_vi === 'nv' ? '—' : `<input type="checkbox" name="chi_truc" ${l.chi_truc ? 'checked' : ''}>`}</td>
        <td class="center"><input type="checkbox" name="hoat_dong" ${l.hoat_dong ? 'checked' : ''}></td><td style="white-space:nowrap"><button class="btn sm" data-luu>Lưu</button>${/^TM\d+$/.test(l.ma) ? ` <button class="btn sm ghost" data-xoa-loi title="Xoá mục thêm nhầm (chỉ khi chưa ghi cho lớp nào)">Xoá</button>` : ''}</td></tr>`; }).join('')}</tbody></table></div>`).join('');
    const f = nd.querySelector('#fLoi');
    const doiKieu = () => {
      const bac = f.kieu.value === 'bac';
      f.querySelectorAll('[data-k=don]').forEach((x) => { x.hidden = bac; });
      f.querySelectorAll('[data-k=bac]').forEach((x) => { x.hidden = !bac; });
      f.querySelectorAll('[data-k=bac3]').forEach((x) => { x.hidden = !bac || !f.nhom.value.endsWith('_tru'); });
      if (bac) f.don_vi.value = 'hs';
      f.don_vi.disabled = bac;
    };
    f.kieu.addEventListener('change', doiKieu); f.nhom.addEventListener('change', doiKieu);
    f.addEventListener('submit', async (e) => {
      e.preventDefault();
      const body = { nhom: f.nhom.value, ten: f.ten.value, don_vi: f.kieu.value === 'bac' ? 'hs' : f.don_vi.value, kieu: f.kieu.value, ghi_chu: f.ghi_chu.value,
        chi_truc: f.chi_truc.checked, ky_luat: f.ky_luat.checked, dien_thoai: f.dien_thoai.checked, phap_luat: f.phap_luat.checked };
      if (body.kieu === 'bac') body.tham_so = { duoi5: f.b1.value, tu5: f.b2.value, tu11: f.nhom.value.endsWith('_tru') ? f.b3.value : '' };
      else body.diem = f.diem.value;
      const r = await lam(e.submitter, () => post('/danh-muc-loi', body), 'Đã thêm mục mới');
      if (r) { await napNoiBo(); await veLoi(); toast(`Đã thêm (mã ${r.ma}). Mục mới đã có ở trang nhập số liệu.`); }
    });
    nd.querySelectorAll('[data-xoa-loi]').forEach((b) => b.addEventListener('click', async () => {
      const tr = b.closest('tr');
      if (!(await xacNhan(`Xoá mục "${tr.querySelector('[name=ten]').value}"?`, 'Xoá'))) return;
      const r = await lam(b, () => del(`/danh-muc-loi/${tr.dataset.ma}`), 'Đã xoá');
      if (r) { await napNoiBo(); veLoi(); }
    }));
    nd.querySelectorAll('tr[data-ma]').forEach((tr) => tr.querySelector('[data-luu]').addEventListener('click', async (e) => {
      const g = (n) => tr.querySelector(`[name=${n}]`);
      const body = { ten: g('ten').value, diem: g('diem').value, ky_luat: g('ky_luat').checked, dien_thoai: g('dien_thoai').checked, phap_luat: g('phap_luat').checked, hoat_dong: g('hoat_dong').checked };
      if (g('chi_truc')) body.chi_truc = g('chi_truc').checked;
      if (tr.dataset.kieu === 'bac') body.tham_so = { duoi5: g('b1').value, tu5: g('b2').value, tu11: g('b3') ? g('b3').value : '' };
      const r = await lam(e.target, () => put(`/danh-muc-loi/${tr.dataset.ma}`, body), 'Đã lưu');
      if (r) await napNoiBo();
    }));
  }

  async function veGvcn() {
    const ds = await get('/tieu-chi-gvcn');
    const dsMuc = [...new Set(ds.map((t) => t.muc))];
    const formThem = `<details class="card"><summary><b>➕ Thêm tiêu chí GVCN mới</b> <span class="small muted">(khi quy chế thi đua thay đổi hoặc trường khác dùng)</span></summary>
      <form id="fTc" autocomplete="off" style="margin-top:10px"><div class="fgrid">
        <div class="full"><label for="tMuc">Thuộc mục</label><select id="tMuc" name="muc" required>${dsMuc.map((m) => `<option>${esc(m)}</option>`).join('')}<option value="__moi">➕ Mục mới…</option></select></div>
        <div class="full" id="oMucMoi" hidden><label for="tMucMoi">Tên mục mới</label><input id="tMucMoi" name="muc_moi" maxlength="100" placeholder="VD: Công tác xã hội"></div>
        <div class="full"><label for="tTen">Nội dung tiêu chí</label><input id="tTen" name="ten" required maxlength="300"></div>
        <div><label for="tDiem">Điểm mỗi lần (âm = trừ, dương = cộng)</label><input id="tDiem" name="diem" type="number" step="0.5" required placeholder="VD -5 hoặc 2"></div>
        <div><label for="tTd">Bộ phận theo dõi (được ghi điểm)</label><select id="tTd" name="theo_doi"><option>BGH</option><option>Chuyên môn</option><option>Đoàn trường</option><option>Ban LĐ</option></select></div>
        <div class="full"><label class="chk"><input type="checkbox" name="cam_quy_doi"> Vi phạm tiêu chí này thì GVCN không được quy đổi điểm theo thứ hạng</label></div>
      </div>
      <div class="note small" style="margin-top:8px">Mã tiêu chí máy tự đặt tiếp theo mục (VD I.9). Tiêu chí mới chỉ tính khi được ghi điểm; <b>điểm GVCN đã có không thay đổi</b>. BGH ghi được tiêu chí do BGH, Chuyên môn theo dõi; BCH Đoàn ghi tiêu chí do Đoàn trường, Ban LĐ theo dõi.</div>
      <div style="margin-top:10px"><button class="btn">Thêm tiêu chí</button></div></form></details>`;
    nd.innerHTML = formThem + `<div class="note small">Điểm âm = trừ, dương = cộng. Mục <span class="pill ok">tự động</span> có công thức riêng nên chỉ sửa được mức điểm đơn vị (VD điểm mỗi lần lao động không đạt).</div><div class="tw"><table class="table-in"><thead><tr><th>Mã</th><th>Nội dung</th><th>Điểm</th><th>Theo dõi</th><th>Dùng</th><th></th></tr></thead><tbody>
      ${ds.map((t) => `<tr data-ma="${t.ma}"><td><b>${t.ma}</b></td><td style="min-width:320px"><input name="ten" value="${esc(t.ten)}">${t.tu_dong ? ' <span class="pill ok">tự động</span>' : ''}</td><td><input name="diem" type="number" step="0.5" value="${t.diem}" style="width:90px"></td><td>${esc(t.theo_doi)}</td><td class="center"><input type="checkbox" name="hoat_dong" ${t.hoat_dong ? 'checked' : ''}></td><td style="white-space:nowrap"><button class="btn sm" data-luu>Lưu</button>${t.them_moi ? ' <button class="btn sm ghost" data-xoa-tc title="Xoá tiêu chí thêm nhầm (chỉ khi chưa ghi điểm)">Xoá</button>' : ''}</td></tr>`).join('')}</tbody></table></div>`;
    const f = nd.querySelector('#fTc');
    f.muc.addEventListener('change', () => { nd.querySelector('#oMucMoi').hidden = f.muc.value !== '__moi'; });
    f.addEventListener('submit', async (e) => {
      e.preventDefault();
      const r = await lam(e.submitter, () => post('/tieu-chi-gvcn', { muc: f.muc.value, muc_moi: f.muc_moi.value, ten: f.ten.value, diem: f.diem.value, theo_doi: f.theo_doi.value, cam_quy_doi: f.cam_quy_doi.checked }), 'Đã thêm tiêu chí');
      if (r) { await napNoiBo(); await veGvcn(); toast(`Đã thêm tiêu chí ${r.ma}. Tiêu chí mới đã có ở trang Thi đua GVCN → Ghi điểm.`); }
    });
    nd.querySelectorAll('[data-xoa-tc]').forEach((b) => b.addEventListener('click', async () => {
      const tr = b.closest('tr');
      if (!(await xacNhan(`Xoá tiêu chí ${tr.dataset.ma}?`, 'Xoá'))) return;
      const r = await lam(b, () => del(`/tieu-chi-gvcn/${encodeURIComponent(tr.dataset.ma)}`), 'Đã xoá');
      if (r) { await napNoiBo(); veGvcn(); }
    }));
    nd.querySelectorAll('tr[data-ma]').forEach((tr) => tr.querySelector('[data-luu]').addEventListener('click', async (e) => {
      const g = (n) => tr.querySelector(`[name=${n}]`);
      const r = await lam(e.target, () => put(`/tieu-chi-gvcn/${tr.dataset.ma}`, { ten: g('ten').value, diem: g('diem').value, hoat_dong: g('hoat_dong').checked }), 'Đã lưu');
      if (r) await napNoiBo();
    }));
  }
  veTabs(); await tai();
}
