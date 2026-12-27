// TỔNG QUAN: việc cần làm trong tuần, lối tắt theo vai trò, đăng thông báo.
import { get, post, put, del } from '../api.js';
import { S } from '../app.js';
import { esc, so, VAI_TRO, ngayVN, lam, toast, giaTri, hangHtml, xacNhan, xemAnhTo } from '../ui.js';
import { thuNhoAnh } from './_anh.js';

export async function render(root) {
  const q = await get('/tong-quan');
  const vt = S.user.vai_tro;
  const t = q.tuan_hien_tai;
  const cho = (p, ten, mo) => `<a class="card" href="#/${p}" style="display:block;text-decoration:none;color:inherit;margin:0"><b>${ten}</b><div class="muted small">${mo}</div></a>`;

  const loiTat = [];
  if (!q.so_tuan) loiTat.push('Chưa có tuần học nào. ' + (vt === 'admin' ? 'Vào <a href="#/tuan">Quản lý tuần</a> để tạo cả năm học một lần.' : 'Nhờ quản trị viên tạo lịch tuần.'));
  if (q.so_khieu_nai_moi && vt !== 'gvcn') loiTat.push(`Có <b>${q.so_khieu_nai_moi}</b> phản hồi mới chờ xử lý → <a href="#/khieu-nai">xem ngay</a>`);
  if (t && !t.lop_truc && vt !== 'gvcn') loiTat.push(`Tuần ${t.so_tuan} chưa chọn lớp trực tuần → <a href="#/tuan">chọn lớp trực</a>`);
  if (t && q.lop_chua_nhap_gio?.length && ['admin', 'bch'].includes(vt)) loiTat.push(`Tuần ${t.so_tuan}: <b>${q.lop_chua_nhap_gio.length}</b>${q.so_lop ? '/' + q.so_lop : ''} lớp chưa nhập giờ học (${q.lop_chua_nhap_gio.slice(0, 8).join(', ')}${q.lop_chua_nhap_gio.length > 8 ? '…' : ''})`);
  if (t && q.lop_cho_duyet_gio?.length && ['admin', 'bch'].includes(vt)) loiTat.push(`Tuần ${t.so_tuan}: <b>${q.lop_cho_duyet_gio.length}</b> lớp đã gửi giờ học, đang chờ duyệt (${q.lop_cho_duyet_gio.slice(0, 8).join(', ')}${q.lop_cho_duyet_gio.length > 8 ? '…' : ''})`);
  if (t && !t.cong_bo && ['admin', 'bch'].includes(vt) && q.ghi_nhan_tuan) loiTat.push(`Tuần ${t.so_tuan} đã có ${q.ghi_nhan_tuan} dòng ghi nhận, chưa công bố cho học sinh`);

  root.innerHTML = `
    <h1>Xin chào, ${esc(q.nguoi_dung)}</h1>
    <p class="muted">${VAI_TRO[vt]}${S.user.lop_id ? ' · lớp ' + esc(S.user.lop_id) : ''}${t ? ` · Hôm nay thuộc <b>tuần ${t.so_tuan}</b> (${ngayVN(t.tu_ngay)} – ${ngayVN(t.den_ngay)})` : ''}</p>
    ${vt === 'gvcn' && q.lop_toi_tuan ? `<div class="card"><h2>Lớp ${esc(q.lop_cua_toi)} tuần ${t.so_tuan}</h2><div class="grid g3"><div class="stat"><b>${hangHtml(q.lop_toi_tuan.hang_khoi)}</b><span>Hạng trong khối (tạm tính)</span></div><div class="stat"><b>${so(q.lop_toi_tuan.tong, 1)}</b><span>Điểm tuần tạm tính</span></div>${q.lop_toi_tuan.la_lop_truc ? '<div class="stat"><b>🚩</b><span>Lớp em là LỚP TRỰC TUẦN này — có quyền nhập số liệu</span></div>' : ''}</div></div>` : ''}
    <div class="grid g4" style="margin-bottom:16px">
      <div class="stat"><b>${q.so_tuan_cong_bo}/${q.so_tuan}</b><span>Tuần đã công bố</span></div>
      <div class="stat"><b>${q.ghi_nhan_tuan ?? 0}</b><span>Dòng ghi nhận tuần này</span></div>
      <div class="stat"><b>${q.so_hs}</b><span>Học sinh trong hệ thống</span></div>
      <div class="stat"><b>${q.so_khieu_nai_moi}</b><span>Phản hồi chờ xử lý</span></div></div>
    <div class="card"><h2>✅ Việc cần làm</h2>${loiTat.length ? `<ul>${loiTat.map((x) => `<li>${x}</li>`).join('')}</ul>` : '<p class="muted">Hiện chưa có việc nào tồn đọng. 🎉</p>'}</div>
    <h2>Lối tắt</h2>
    <div class="grid g3">
      ${['admin', 'bch', 'gvcn'].includes(vt) ? cho('nhap-tuan', '✏️ Nhập số liệu tuần', vt === 'gvcn' ? 'Chỉ mở khi lớp em là lớp trực tuần' : 'Lỗi nề nếp, giờ học') : ''}
      ${cho('tong-hop', '📊 Tổng hợp & xếp hạng', 'Tuần – tháng – học kỳ – năm học, xuất Excel, in bảng ký')}
      ${cho('hoi-thi', '🏆 Kết quả hội thi', S.user.quyen?.hoi_thi ? 'Tải ảnh kết quả, máy đọc ra từng lớp, tính điểm học kỳ' : 'Giải và điểm cộng của từng lớp')}
      ${cho('chat-luong', '📈 Chất lượng thi', 'Điểm TB, thứ hạng, bậc so với mốc')}
      ${cho('vi-pham-thi', '📝 Vi phạm quy chế thi', vt === 'gvcn' ? 'Học sinh lớp mình, theo từng kỳ thi' : 'Danh sách theo từng kỳ thi')}
      ${['admin', 'bch', 'bgh'].includes(vt) ? cho('lao-dong-ve-sinh', '🧹 Lao động – vệ sinh', 'Tải ảnh biên bản vệ sinh, kế hoạch lao động') : ''}
      ${cho('gvcn', '👩‍🏫 Thi đua GVCN', 'Điểm 100 gốc, xếp thứ, quy đổi')}
      ${cho('danh-hieu', '🌟 Lớp tiên tiến', 'Xét đủ 6 tiêu chuẩn')}
      ${cho('hoc-sinh', '🧑‍🎓 Học sinh', 'Danh sách theo mã, mã tra cứu, cảnh báo xử lý')}
      ${cho('huong-dan', '📖 Hướng dẫn sử dụng', 'Từng bước theo vai trò')}
    </div>
    ${['bch', 'bgh', 'admin'].includes(vt) ? `<h2>📢 Đăng thông báo cho học sinh</h2><div class="card"><form id="tb"><div class="fgrid">
      <div class="full"><label for="tbT">Tiêu đề</label><input id="tbT" name="tieu_de" required maxlength="150"></div>
      <div class="full"><label for="tbN">Nội dung</label><textarea id="tbN" name="noi_dung" maxlength="1500"></textarea></div>
      <div class="full"><label>Ảnh kèm theo (không bắt buộc, tối đa 3 ảnh — ví dụ ảnh lịch thi)</label>
        <div class="row" style="gap:10px;flex-wrap:wrap;align-items:center"><label class="btn sec" for="tbF" style="cursor:pointer">🖼️ Chọn tệp ảnh</label><input id="tbF" type="file" accept="image/*" multiple style="position:absolute;width:1px;height:1px;opacity:0">
        <label class="btn sec" for="tbC" style="cursor:pointer">📷 Chụp ảnh</label><input id="tbC" type="file" accept="image/*" capture="environment" style="position:absolute;width:1px;height:1px;opacity:0"></div>
        <div id="tbXem" class="row" style="gap:10px;flex-wrap:wrap;margin-top:8px"></div>
        <div class="hint">⚠️ Trang thông báo ai cũng xem được, không cần đăng nhập. Chỉ đăng <b>lịch chung</b> (môn, ngày, ca, giờ, phòng theo lớp); <b>không</b> đăng ảnh danh sách có họ tên, ngày sinh, số báo danh học sinh.</div></div>
      <div><label class="chk"><input type="checkbox" name="ghim"> Ghim lên đầu</label></div><div class="row" style="gap:10px"><button class="btn" id="tbNut">Đăng thông báo</button><button type="button" class="btn ghost" id="tbHuy" hidden>Huỷ sửa</button></div></div></form>
      <div id="dsTb"></div></div>` : ''}`;

  const ve = async () => {
    const el = root.querySelector('#dsTb'); if (!el) return;
    const tt = await get('/cong-khai/thong-tin');
    el.innerHTML = tt.thong_bao.length ? `<h3>Đang hiển thị</h3>${tt.thong_bao.map((x) => `<div class="row between" style="padding:6px 0;border-bottom:1px solid var(--line)"><span>${x.ghim ? '📌 ' : ''}${esc(x.tieu_de)}${x.anh?.length ? ` <small class="muted">· 🖼️ ${x.anh.length} ảnh</small>` : ''}</span><span class="row" style="gap:6px"><button class="btn sm ghost" data-sua="${x.id}">✏️ Sửa</button><button class="btn sm ghost" data-xoa="${x.id}">Gỡ</button></span></div>`).join('')}` : '';
    el.querySelectorAll('[data-sua]').forEach((b) => b.addEventListener('click', () => batSua(tt.thong_bao.find((x) => String(x.id) === b.dataset.sua))));
    el.querySelectorAll('[data-xoa]').forEach((b) => b.addEventListener('click', async () => { if (await xacNhan('Gỡ thông báo này?', 'Gỡ')) { await lam(b, () => del(`/thong-bao/${b.dataset.xoa}`), 'Đã gỡ'); ve(); } }));
  };
  // 1.85.0: ảnh kèm thông báo — thu nhỏ ngay khi chọn (cạnh dài 2000px, JPEG) rồi giữ trong danh sách chờ đăng.
  const anhCho = []; // [{ b64, url }] ảnh mới · [{ id, url }] ảnh cũ đang giữ (khi sửa)
  // 1.88.0: sửa thông báo đã đăng — nạp lên chính khung đăng, nút đổi thành "Lưu thay đổi".
  let dangSua = null;
  const boAnh = (a) => { if (a.b64) URL.revokeObjectURL(a.url); };
  const thoatSua = () => {
    dangSua = null; const f = root.querySelector('#tb'); if (!f) return;
    f.reset(); anhCho.splice(0).forEach(boAnh); veAnh();
    root.querySelector('#tbNut').textContent = 'Đăng thông báo'; root.querySelector('#tbHuy').hidden = true;
  };
  const batSua = (x) => {
    if (!x) return; const f = root.querySelector('#tb');
    anhCho.splice(0).forEach(boAnh);
    dangSua = x.id;
    f.tieu_de.value = x.tieu_de || ''; f.noi_dung.value = x.noi_dung || ''; f.ghim.checked = !!x.ghim;
    (x.anh || []).forEach((id) => anhCho.push({ id, url: `/api/cong-khai/thong-bao-anh/${id}` }));
    veAnh();
    root.querySelector('#tbNut').textContent = '💾 Lưu thay đổi'; root.querySelector('#tbHuy').hidden = false;
    f.scrollIntoView({ behavior: 'smooth', block: 'start' }); f.tieu_de.focus({ preventScroll: true });
    toast('Đang sửa thông báo: chỉnh chữ, bỏ ✕ hoặc thêm ảnh rồi bấm Lưu thay đổi');
  };
  const veAnh = () => {
    const x = root.querySelector('#tbXem'); if (!x) return;
    x.innerHTML = anhCho.map((a, i) => `<div style="position:relative"><img src="${a.url}" alt="Ảnh ${i + 1}" data-khong-xoay data-xem="${i}" title="Bấm để xem to" style="height:90px;border-radius:6px;border:1px solid var(--line);cursor:zoom-in"><button type="button" class="btn sm ghost" data-bo="${i}" title="Bỏ ảnh này" style="position:absolute;top:2px;right:2px;padding:0 6px">✕</button></div>`).join('') + (anhCho.length ? '<div class="hint" style="flex-basis:100%;margin:0">Bấm vào ảnh để xem to, kiểm tra đúng tệp chưa; chọn nhầm thì bấm ✕ để bỏ.</div>' : '');
    // 1.88.1: bấm ảnh nhỏ để xem to trước khi đăng/lưu (phòng chọn nhầm tệp).
    x.querySelectorAll('[data-xem]').forEach((im) => im.addEventListener('click', () => { const i = Number(im.dataset.xem); xemAnhTo(anhCho[i].url, `Ảnh ${i + 1}/${anhCho.length}${anhCho[i].id ? ' (đã đăng)' : ' (mới chọn, chưa lưu)'}`); }));
    x.querySelectorAll('[data-bo]').forEach((b) => b.addEventListener('click', () => { const [a] = anhCho.splice(Number(b.dataset.bo), 1); boAnh(a); veAnh(); }));
  };
  const themAnh = async (e) => {
    const files = [...(e.target.files || [])]; e.target.value = '';
    for (const f of files) {
      if (anhCho.length >= 3) { toast('Mỗi thông báo tối đa 3 ảnh', 'warn'); break; }
      try {
        const r = await thuNhoAnh(f, 2000);
        const bin = atob(r.b64); const u8 = new Uint8Array(bin.length); for (let i = 0; i < bin.length; i++) u8[i] = bin.charCodeAt(i);
        anhCho.push({ b64: r.b64, url: URL.createObjectURL(new Blob([u8], { type: 'image/jpeg' })) });
      } catch (err) { toast(String(err.message || err).replace(/sổ/g, 'ảnh'), 'bad'); }
    }
    veAnh();
  };
  root.querySelector('#tbF')?.addEventListener('change', themAnh);
  root.querySelector('#tbC')?.addEventListener('change', themAnh);
  root.querySelector('#tbHuy')?.addEventListener('click', thoatSua);
  root.querySelector('#tb')?.addEventListener('submit', async (e) => {
    e.preventDefault();
    const moi = anhCho.filter((a) => a.b64).map((a) => a.b64);
    const r = dangSua
      ? await lam(e.submitter, () => put(`/thong-bao/${dangSua}`, { ...giaTri(e.target), giu_anh: anhCho.filter((a) => a.id).map((a) => a.id), anh: moi }), 'Đã lưu thay đổi')
      : await lam(e.submitter, () => post('/thong-bao', { ...giaTri(e.target), anh: moi }), 'Đã đăng thông báo');
    if (r) { thoatSua(); ve(); }
  });
  ve();
}
