'use strict';
// 1.80.7 — Kiểm tra các LUỒNG GHI / SỬA / XOÁ quan trọng trên bản DEMO đang chạy: node tests/luong-ghi.js [http://localhost:3001]
// Chạy SAU khi tạo demo mới (tools/du-lieu-mau.js). Dùng tuần 14 (chưa khoá) và tuần 1 (đã khoá) của dữ liệu mẫu.
const BASE = process.argv[2] || 'http://localhost:3001';
let ok = 0; let loi = 0;
const chk = (ten, dk, ct = '') => { if (dk) ok++; else { loi++; console.log('✖', ten, ct); } };
async function g(m, p, b, h = {}) {
  const r = await fetch(BASE + '/api' + p, { method: m, headers: { 'Content-Type': 'application/json', ...h }, body: b ? JSON.stringify(b) : undefined });
  const t = await r.text(); let d; try { d = JSON.parse(t); } catch { d = t; }
  return { s: r.status, d, ck: (r.headers.get('set-cookie') || '').split(';')[0] };
}
const dn = async (u) => ({ cookie: (await g('POST', '/dang-nhap', { ten_dang_nhap: u, mat_khau: 'Demo12345' })).ck });
const anhPng = () => { // ảnh PNG 1x1 đủ lớn (> 200 byte) cho máy chủ nhận
  const b = Buffer.alloc(400); Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]).copy(b); return b.toString('base64'); };

(async () => {
  const AD = await dn('admin'); const BCH = await dn('bch1'); const GV = await dn('gvcn10a1');
  const tuans = (await g('GET', '/tuan', null, AD)).d;
  const T = tuans.find((t) => !t.khoa && !t.qua_han_nhap && t.lop_truc); const tId = T.id; const truc = T.lop_truc;
  const lop = ['12A6', '12A7', '10A5'].find((l) => l !== truc);

  // ---- 1. Giờ học do BCH/admin nhập ở bảng: tổng 0 bị chặn, nộp muộn thì được, sửa được
  let r = await g('PUT', '/hoc-tap-tuan', { tuan_id: tId, lop_id: lop, tong_gio: 0, gio_tot: 0 }, AD); chk('tổng giờ = 0 bị chặn', r.s === 400, r.s + ' ' + JSON.stringify(r.d));
  r = await g('PUT', '/hoc-tap-tuan', { tuan_id: tId, lop_id: lop, tong_gio: 0, nop_so_dung_han: 0 }, AD); chk('tổng 0 + nộp sổ muộn được lưu', r.s === 200, JSON.stringify(r.d));
  r = await g('PUT', '/hoc-tap-tuan', { tuan_id: tId, lop_id: lop, tong_gio: 30, gio_tot: 20, gio_kha: 10, nop_so_dung_han: 1 }, AD); chk('sửa giờ học', r.s === 200);
  let gio = (await g('GET', `/hoc-tap-tuan?tuan_id=${tId}`, null, AD)).d.find((x) => x.lop_id === lop);
  chk('giờ học lưu đúng', gio && gio.tong_gio === 30 && gio.gio_tot === 20 && gio.gio_kha === 10 && gio.nop_so_dung_han === 1, JSON.stringify(gio));
  r = await g('PUT', '/hoc-tap-tuan', { tuan_id: tId, lop_id: lop, tong_gio: 10, gio_tot: 20 }, AD); chk('Tốt > tổng bị chặn', r.s === 400);
  let th = (await g('GET', `/tong-hop/tuan/${tId}`, null, AD)).d.ds.find((x) => x.lop_id === lop);
  chk('tổng hợp: có giờ học thì không "chưa nhập"', th.chua_nhap === false && th.hoctap > 0, JSON.stringify([th.chua_nhap, th.hoctap]));
  const tuKhoa = tuans.find((t) => t.khoa);
  if (tuKhoa) { r = await g('PUT', '/hoc-tap-tuan', { tuan_id: tuKhoa.id, lop_id: lop, tong_gio: 30, gio_tot: 30 }, BCH); chk('tuần đã khoá: không sửa giờ học', r.s === 403 || r.s === 400, r.s); }

  // ---- 2. Báo cáo lớp: cán sự gửi → lớp trực duyệt → BCH sửa sau duyệt → hoàn tác
  const lopBc = ['12A8', '12A9', '11A9'].find((l) => l !== truc);
  const hs = (await g('GET', `/hoc-sinh?lop_id=${lopBc}`, null, AD)).d[0];
  const cs = (await g('POST', '/can-su', { hs_ma: hs.ma }, AD)).d;
  const p = (await g('POST', '/can-su/dang-nhap', { ma: cs.hs_ma, ma_nhap: cs.ma_nhap })).d; const CS = { 'X-Can-Su': p.t };
  // 1.80.7: ảnh sổ đầu bài không bắt buộc — chưa có ảnh vẫn tính phiếu, lưu nháp, gửi được
  r = await g('POST', '/can-su/tam-tinh', { tuan_id: tId, dong: [], gio: { tong_gio: 28, gio_tot: 20, gio_kha: 8 } }, CS); chk('chưa có ảnh vẫn tính phiếu', r.s === 200, JSON.stringify(r.d));
  r = await g('PUT', '/can-su/bao-cao', { tuan_id: tId, dong: [], gio: { tong_gio: 28, gio_tot: 20, gio_kha: 8 } }, CS); chk('chưa có ảnh vẫn lưu nháp', r.s === 200, JSON.stringify(r.d));
  r = await g('PUT', '/can-su/bao-cao', { tuan_id: tId, dong: [], gio: { tong_gio: 28, gio_tot: 20, gio_kha: 8 }, gui: true }, CS); chk('chưa có ảnh vẫn gửi được', r.s === 200 && r.d.trang_thai === 'cho_duyet', JSON.stringify(r.d).slice(0, 200));
  r = await g('POST', '/can-su/anh', { tuan_id: tId, anh: anhPng() }, CS); chk('cán sự tải ảnh', r.s === 200, JSON.stringify(r.d));
  r = await g('PUT', '/can-su/bao-cao', { tuan_id: tId, dong: [], gio: { tong_gio: 0 }, gui: true }, CS); chk('báo cáo trống (tổng giờ 0) không gửi được', r.s === 400, r.s);
  r = await g('PUT', '/can-su/bao-cao', { tuan_id: tId, dong: [], gio: { tong_gio: 28, gio_tot: 20, gio_kha: 8 }, gui: true }, CS); chk('cán sự gửi báo cáo', r.s === 200, JSON.stringify(r.d));
  r = await g('PUT', '/can-su/bao-cao', { tuan_id: tId, dong: [], gio: { tong_gio: 28, gio_tot: 21, gio_kha: 7 }, giu: true }, CS); chk('sửa sau khi gửi (giữ trạng thái)', r.s === 200);
  let bc = (await g('GET', `/can-su/bao-cao?tuan_id=${tId}`, null, CS)).d.bao_cao;
  chk('vẫn chờ duyệt, số mới', bc.trang_thai === 'cho_duyet' && bc.gio.gio_tot === 21, JSON.stringify([bc.trang_thai, bc.gio]));
  th = (await g('GET', `/tong-hop/tuan/${tId}`, null, AD)).d.ds.find((x) => x.lop_id === lopBc);
  chk('tổng hợp: chờ duyệt, có giờ học, chưa cộng điểm', th.bc_trang_thai === 'cho_duyet' && th.bc_co_gio === true && th.hoctap === 0, JSON.stringify([th.bc_trang_thai, th.bc_co_gio, th.hoctap]));
  // lớp trực duyệt
  const hsT = (await g('GET', `/hoc-sinh?lop_id=${truc}`, null, AD)).d[0];
  const csT = (await g('POST', '/can-su', { hs_ma: hsT.ma }, AD)).d;
  const pT = (await g('POST', '/can-su/dang-nhap', { ma: csT.hs_ma, ma_nhap: csT.ma_nhap })).d; const TR = { 'X-Can-Su': pT.t };
  r = await g('POST', `/bao-cao-lop/${bc.id}/duyet`, { dong: [], ghi_gio: true, gio: bc.gio }, TR); chk('lớp trực duyệt', r.s === 200, JSON.stringify(r.d));
  gio = (await g('GET', `/hoc-tap-tuan?tuan_id=${tId}`, null, AD)).d.find((x) => x.lop_id === lopBc);
  chk('duyệt → ghi giờ học đúng', gio && gio.tong_gio === 28 && gio.gio_tot === 21 && gio.gio_kha === 7, JSON.stringify(gio));
  r = await g('POST', `/bao-cao-lop/${bc.id}/duyet`, { dong: [], ghi_gio: true }, TR); chk('duyệt lần hai bị chặn', r.s === 400);
  r = await g('PUT', '/can-su/bao-cao', { tuan_id: tId, dong: [], gio: { tong_gio: 28, gio_tot: 28 }, giu: true }, CS); chk('cán sự không sửa được báo cáo đã duyệt', r.s >= 400, r.s);
  r = await g('POST', `/bao-cao-lop/${bc.id}/sua-sau-duyet`, { dong: [], ghi_gio: true, gio: { tong_gio: 28, gio_tot: 25, gio_kha: 3 }, ly_do: 'Thử sửa' }, BCH); chk('BCH sửa sau duyệt', r.s === 200, JSON.stringify(r.d));
  gio = (await g('GET', `/hoc-tap-tuan?tuan_id=${tId}`, null, AD)).d.find((x) => x.lop_id === lopBc);
  chk('sửa sau duyệt → giờ học mới', gio.gio_tot === 25 && gio.gio_kha === 3, JSON.stringify(gio));
  r = await g('POST', `/bao-cao-lop/${bc.id}/hoan-tac`, {}, BCH); chk('BCH hoàn tác duyệt', r.s === 200, JSON.stringify(r.d));
  gio = (await g('GET', `/hoc-tap-tuan?tuan_id=${tId}`, null, AD)).d.find((x) => x.lop_id === lopBc);
  chk('hoàn tác → giờ học về như trước (chưa có)', !gio, JSON.stringify(gio));
  th = (await g('GET', `/tong-hop/tuan/${tId}`, null, AD)).d.ds.find((x) => x.lop_id === lopBc);
  chk('hoàn tác → chờ duyệt lại', th.bc_trang_thai === 'cho_duyet' && th.hoctap === 0);

  // ---- 3. Nề nếp theo lô (lớp trực): thay thế, không cộng trùng
  const lopN = ['10A4', '10A6'].find((l) => l !== truc);
  const lo = (n) => ({ tuan_id: tId, thay_the: true, dong: [{ lop_id: lopN, ma_loi: 'MUON_KP', so_luong: n, ghi_chu: `Từ bảng tổng hợp nề nếp tuần ${T.so_tuan}` }] });
  r = await g('POST', '/ghi-nhan/lo', lo(3), TR); chk('lớp trực lưu nề nếp theo lô', r.s === 200, JSON.stringify(r.d));
  r = await g('POST', '/ghi-nhan/lo', lo(2), TR); chk('lưu lại (cập nhật)', r.s === 200, JSON.stringify(r.d));
  const sum = async () => (await g('GET', `/ghi-nhan?tuan_id=${tId}&lop_id=${lopN}`, null, AD)).d.filter((x) => x.ma_loi === 'MUON_KP').reduce((a, x) => a + x.so_luong, 0);
  chk('cập nhật thay số cũ, không cộng dồn', (await sum()) === 2, String(await sum()));
  // theo tên
  const hsN = (await g('GET', `/hoc-sinh?lop_id=${lopN}`, null, AD)).d.slice(0, 2);
  r = await g('POST', '/ghi-nhan', { tuan_id: tId, lop_id: lopN, ma_loi: 'TRANG_PHUC', so_luong: 1, hs_ma: hsN[0].ma, ghi_chu: 'Nhập theo danh sách lớp' }, TR); chk('lớp trực nhập theo tên', r.s === 200, JSON.stringify(r.d));
  const gid = r.d.id;
  r = await g('DELETE', `/ghi-nhan/${gid}`, null, TR); chk('lớp trực xoá dòng đã nhập', r.s === 200, JSON.stringify(r.d));
  r = await g('POST', '/ghi-nhan', { tuan_id: tId, lop_id: lopN, ma_loi: 'TRANG_PHUC', so_luong: 1, hs_ma: hsN[0].ma }, GV); chk('GVCN không nhập nề nếp', r.s === 403);
  // 1.81.0: cột Khác (theo số lượng) — lỗi ngoài 4 cột chính, kể cả lỗi tính cho cả lớp; điểm trừ máy chủ = mức trừ của lỗi × số lượt
  const dmLoi = (await g('GET', '/danh-muc-loi', null, AD)).d;
  const COT_CHINH = ['MUON_KP', 'TRANG_PHUC', 'MU_BH', 'NGHI_KP', 'TRUC_NHAT'];
  const khacSl = dmLoi.filter((l) => l.hoat_dong && l.nhom === 'nenep_tru' && l.kieu === 'don' && !COT_CHINH.includes(l.ma) && l.ma !== 'KHONG_HT_TRUC');
  const kLop = khacSl.find((l) => l.don_vi === 'lop'); const kHs = khacSl.find((l) => l.don_vi === 'hs');
  chk('danh sách Khác có cả lỗi cả lớp và lỗi từng HS', kLop && kHs, JSON.stringify(khacSl.map((l) => [l.ma, l.don_vi])));
  const truLoi = async (ma) => ((await g('GET', `/tong-hop/tuan/${tId}`, null, AD)).d.ds.find((x) => x.lop_id === lopN).nenep_ct.chi_tiet || []).find((c) => c.ma === ma);
  for (const [l, n] of [[kLop, 2], [kHs, 3]]) {
    if (!l) continue;
    r = await g('POST', '/ghi-nhan', { tuan_id: tId, lop_id: lopN, ma_loi: l.ma, so_luong: n, ghi_chu: 'Nhập theo số lượng (không có tên học sinh)' }, TR); chk(`lớp trực nhập Khác theo số lượng (${l.ma})`, r.s === 200, JSON.stringify(r.d));
    const ct = await truLoi(l.ma); chk(`điểm trừ Khác ${l.ma} = ${l.diem} × ${n}`, ct && ct.so_luong === n && Math.abs(ct.diem + l.diem * n) < 1e-9, JSON.stringify(ct));
    if (r.d?.id) await g('DELETE', `/ghi-nhan/${r.d.id}`, null, TR);
    chk(`xoá dòng Khác ${l.ma} thì hết trừ`, !(await truLoi(l.ma)));
  }
  // 1.81.1: NHẬP THEO SỐ LƯỢNG ngay trên bảng khối — PUT /ghi-nhan/so-luong (đặt lại số lượt không tên của ô, một giao dịch)
  {
    const S2 = require('../server/scoring.js');
    const lopQ = ['11A4', '11A5', '12A3'].find((l) => l !== truc && l !== lopN);
    const rl = (m) => dmLoi.find((x) => x.ma === m);
    const bac = dmLoi.find((l) => l.hoat_dong && l.nhom === 'nenep_tru' && l.kieu === 'bac');
    const ctLop = async () => (await g('GET', `/tong-hop/tuan/${tId}`, null, AD)).d.ds.find((x) => x.lop_id === lopQ).nenep_ct;
    const datSl = (dong, ai = BCH) => g('PUT', '/ghi-nhan/so-luong', { tuan_id: tId, dong: dong.map(([m, n, l]) => ({ lop_id: l || lopQ, ma_loi: m, so_luong: n })) }, ai);
    const ktra = async (ten, mong) => { // mong: {mã: số lượt} — điểm từng lỗi = scoring.diemMuc(mức trừ, số lượt), tổng trừ khớp
      const ct = await ctLop(); let tong = 0;
      for (const [m, n] of Object.entries(mong)) { const c = ct.chi_tiet.find((x) => x.ma === m); const d = S2.diemMuc(rl(m), n); tong += d;
        chk(`${ten}: ${m} = ${n} lượt, trừ ${d}`, n === 0 ? !c : c && c.so_luong === n && Math.abs(c.diem + d) < 1e-9, JSON.stringify(c)); }
      return { ct, tong };
    };
    const truoc = await ctLop();
    r = await datSl([['MUON_KP', 4], ['MU_BH', 2], [kLop.ma, 1], [kHs.ma, 3], ...(bac ? [[bac.ma, 6]] : [])]);
    chk('lưu bảng khối theo số lượng', r.s === 200 && r.d.so_o >= 4, JSON.stringify(r.d));
    let k1 = await ktra('lưu lần 1', { MUON_KP: 4, MU_BH: 2, [kLop.ma]: 1, [kHs.ma]: 3, ...(bac ? { [bac.ma]: 6 } : {}) });
    chk('tổng trừ = trừ cũ + các ô mới', Math.abs(k1.ct.tru - (truoc.tru + k1.tong)) < 1e-6, JSON.stringify([truoc.tru, k1.ct.tru, k1.tong]));
    r = await datSl([['MUON_KP', 2], [kLop.ma, 0]]); chk('sửa số (2) và xoá (0)', r.s === 200, JSON.stringify(r.d));
    await ktra('lưu lại = thay, không cộng dồn', { MUON_KP: 2, [kLop.ma]: 0, MU_BH: 2 });
    // dòng theo tên giữ nguyên; số không tên cộng thêm
    const hsQ = (await g('GET', `/hoc-sinh?lop_id=${lopQ}`, null, AD)).d[0];
    r = await g('POST', '/ghi-nhan', { tuan_id: tId, lop_id: lopQ, ma_loi: 'TRANG_PHUC', hs_ma: hsQ.ma, so_luong: 1, cho_phep_trung: true }, BCH); const idTen = r.d.id;
    r = await datSl([['TRANG_PHUC', 3]]); await ktra('theo tên 1 + số lượng 3', { TRANG_PHUC: 4 });
    r = await datSl([['TRANG_PHUC', 0]]); await ktra('xoá số lượng, giữ dòng theo tên', { TRANG_PHUC: 1 });
    await g('DELETE', `/ghi-nhan/${idTen}`, null, AD);
    // chặn sai, cả lô không lưu
    r = await datSl([['MUON_KP', 9], ['TRUC_NHAT', 1]]); chk('vệ sinh không nhập ở bảng này', r.s === 400, r.s);
    r = await datSl([['MUON_KP', 9], ['MU_BH', -1]]); chk('số âm bị chặn', r.s === 400, r.s);
    r = await datSl([['MUON_KP', 9], ['MU_BH', 1.5]]); chk('số lẻ bị chặn', r.s === 400, r.s);
    r = await datSl([['MUON_KP', 9], ['KHONG_HT_TRUC', 1]]); chk('lỗi lớp trực chỉ cho lớp trực', r.s === 400, r.s);
    await ktra('ô sai → cả lô không lưu', { MUON_KP: 2, MU_BH: 2 });
    r = await datSl([['KHONG_HT_TRUC', 1, truc]]); chk('lớp trực được ghi lỗi không hoàn thành nhiệm vụ', r.s === 200, JSON.stringify(r.d));
    await datSl([['KHONG_HT_TRUC', 0, truc]]);
    r = await datSl([['MUON_KP', 7]], TR); chk('lớp trực không sửa ô BCH đã nhập', r.s === 409, r.s);
    r = await datSl([['MUON_KP', 5, lopN]], TR); chk('lớp trực nhập ô của mình', r.s === 200, JSON.stringify(r.d));
    r = await datSl([['MUON_KP', 1, lopN]], TR); chk('lớp trực sửa ô của mình', r.s === 200);
    r = await g('PUT', '/ghi-nhan/so-luong', { tuan_id: tId, dong: [{ lop_id: lopQ, ma_loi: 'MUON_KP', so_luong: 1 }] }, GV); chk('GVCN không nhập', r.s === 403, r.s);
    // dọn về như trước
    r = await datSl([['MUON_KP', 0], ['MU_BH', 0], [kHs.ma, 0], ...(bac ? [[bac.ma, 0]] : [])]);
    await datSl([['MUON_KP', 2, lopN]], TR);
    const sau = await ctLop(); chk('dọn xong: điểm trừ về như cũ', Math.abs(sau.tru - truoc.tru) < 1e-6, JSON.stringify([truoc.tru, sau.tru]));
  }
  // ảnh nề nếp
  r = await g('POST', '/nen-nep/anh', { tuan_id: tId, khoi: 10, anh: anhPng() }, TR); chk('lớp trực tải ảnh nề nếp', r.s === 200, JSON.stringify(r.d).slice(0, 150));
  const anhId = r.d.anh_id;
  if (anhId) { r = await g('PUT', `/nen-nep/anh/${anhId}/khoi`, { khoi: 11 }, TR); chk('đổi khối của ảnh', r.s === 200, JSON.stringify(r.d)); }
  const dsAnh = (await g('GET', `/nen-nep/anh?tuan_id=${tId}`, null, TR)).d;
  chk('ảnh nề nếp có trong danh sách, đúng khối', JSON.stringify(dsAnh).includes(`"id":${anhId}`) && (dsAnh.ds || dsAnh).find?.((a) => a.id === anhId)?.khoi === 11, JSON.stringify(dsAnh).slice(0, 200));
  if (anhId) { r = await g('POST', `/nen-nep/anh/${anhId}/hoan-tac`, {}, TR); chk('xoá ảnh đã tải', r.s === 200, JSON.stringify(r.d)); }

  // ---- 4. Phản hồi, cấu hình, học sinh, tuần
  r = await g('POST', '/cong-khai/khieu-nai', { lop_id: '10A1', tuan_id: tId, noi_dung: 'Thử phản hồi: lớp em không đi muộn ngày thứ Hai' }); chk('gửi phản hồi công khai', r.s === 200, JSON.stringify(r.d));
  const kn = (await g('GET', '/khieu-nai', null, BCH)).d[0];
  r = await g('PUT', `/khieu-nai/${kn.id}`, { trang_thai: 'da_xu_ly', tra_loi: 'Đã kiểm tra, sửa lại' }, BCH); chk('BCH trả lời phản hồi', r.s === 200, JSON.stringify(r.d));
  chk('GVCN thấy phản hồi lớp mình', (await g('GET', '/khieu-nai', null, GV)).d.some((x) => x.id === kn.id));
  const cfg = (await g('GET', '/cau-hinh', null, AD)).d;
  r = await g('PUT', '/cau-hinh', { ...cfg, han_nhap_gio: '22:00' }, AD); chk('lưu cấu hình', r.s === 200, JSON.stringify(r.d).slice(0, 150));
  chk('cấu hình đổi đúng', (await g('GET', '/cau-hinh', null, AD)).d.han_nhap_gio === '22:00');
  await g('PUT', '/cau-hinh', { ...cfg }, AD);
  r = await g('POST', '/hoc-sinh', { lop_id: '10A1', ma: '10A1-99', ho_ten: 'Nguyen Van Thu' }, BCH); chk('thêm học sinh', r.s === 200, JSON.stringify(r.d));
  r = await g('PUT', '/hoc-sinh/10A1-99', { ho_ten: 'Nguyen Van Thu Sua' }, BCH); chk('sửa học sinh', r.s === 200, JSON.stringify(r.d));
  chk('tên mới đã lưu', (await g('GET', '/hoc-sinh?lop_id=10A1', null, AD)).d.some((h) => h.ma === '10A1-99' && h.ho_ten === 'Nguyen Van Thu Sua'));
  r = await g('DELETE', '/hoc-sinh/10A1-99', null, BCH); chk('xoá học sinh', r.s === 200, JSON.stringify(r.d));
  r = await g('POST', `/tuan/${tId}/khoa`, { khoa: true }, AD); chk('khoá tuần', r.s === 200, JSON.stringify(r.d));
  r = await g('POST', '/ghi-nhan/lo', lo(5), TR); chk('tuần khoá: lớp trực không lưu được', r.s >= 400, r.s);
  r = await g('PUT', '/can-su/bao-cao', { tuan_id: tId, dong: [], gio: { tong_gio: 28, gio_tot: 28 }, giu: true }, CS); chk('tuần khoá: cán sự không sửa được', r.s >= 400, r.s);
  await g('POST', `/tuan/${tId}/khoa`, { khoa: false }, AD);

  console.log(`Luồng ghi: Đạt ${ok} · Lỗi ${loi}`);
  process.exit(loi ? 1 : 0);
})().catch((e) => { console.error(e); process.exit(1); });
