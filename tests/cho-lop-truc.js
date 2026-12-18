'use strict';
// 1.86.0 — Lớp trực kiểm tra trước, BCH chờ lớp trực (có lối "Duyệt không chờ lớp trực" kèm lý do), lớp trực duyệt cùng lúc chỉ lớp đã Khớp.
// Chạy trên bản DEMO đang chạy (sau tools/du-lieu-mau.js): node tests/cho-lop-truc.js [http://localhost:3001]
const BASE = process.argv[2] || 'http://localhost:3001';
let ok = 0; let loi = 0;
const chk = (ten, dk, ct = '') => { if (dk) ok++; else { loi++; console.log('✖', ten, ct); } };
async function g(m, p, b, h = {}) {
  const r = await fetch(BASE + '/api' + p, { method: m, headers: { 'Content-Type': 'application/json', ...h }, body: b ? JSON.stringify(b) : undefined });
  const t = await r.text(); let d; try { d = JSON.parse(t); } catch { d = t; }
  return { s: r.status, d, ck: (r.headers.get('set-cookie') || '').split(';')[0] };
}
const dn = async (u) => ({ cookie: (await g('POST', '/dang-nhap', { ten_dang_nhap: u, mat_khau: 'Demo12345' })).ck });
const GIO = { tong_gio: 28, gio_tot: 20, gio_kha: 8 };

(async () => {
  const AD = await dn('admin'); const BCH = await dn('bch1');
  const tuans = (await g('GET', '/tuan', null, AD)).d;
  const T = tuans.find((t) => !t.khoa && !t.qua_han_nhap && !t.qua_han_duyet && t.lop_truc);
  if (!T) { console.log('Không có tuần mở có lớp trực trong dữ liệu mẫu'); process.exit(1); }
  const tId = T.id; const truc = T.lop_truc;
  // dọn báo cáo cũ của tuần này (dữ liệu mẫu) để đếm cho chắc
  const lops = (await g('GET', '/lop', null, AD)).d.map((l) => l.id).filter((l) => l !== truc);
  const [L1, L2, L3, L4] = lops.slice(-4);
  const guiBc = async (lop) => {
    const hs = (await g('GET', `/hoc-sinh?lop_id=${lop}`, null, AD)).d[0];
    const cs = (await g('POST', '/can-su', { hs_ma: hs.ma }, AD)).d;
    const p = (await g('POST', '/can-su/dang-nhap', { ma: cs.hs_ma, ma_nhap: cs.ma_nhap })).d; const CS = { 'X-Can-Su': p.t };
    const r = await g('PUT', '/can-su/bao-cao', { tuan_id: tId, dong: [], gio: GIO, gui: true }, CS);
    chk(`lớp ${lop} gửi báo cáo`, r.s === 200, JSON.stringify(r.d).slice(0, 200));
    return (await g('GET', `/can-su/bao-cao?tuan_id=${tId}`, null, CS)).d.bao_cao.id;
  };
  const b1 = await guiBc(L1); const b2 = await guiBc(L2); const b3 = await guiBc(L3); const b4 = await guiBc(L4);
  const hsT = (await g('GET', `/hoc-sinh?lop_id=${truc}`, null, AD)).d[0];
  const csT = (await g('POST', '/can-su', { hs_ma: hsT.ma }, AD)).d;
  const TR = { 'X-Can-Su': (await g('POST', '/can-su/dang-nhap', { ma: csT.hs_ma, ma_nhap: csT.ma_nhap })).d.t };

  // 1. Danh sách có cờ cho_lop_truc
  let ds = (await g('GET', `/bao-cao-lop?tuan_id=${tId}`, null, BCH)).d;
  chk('danh sách: báo cáo chưa kiểm tra là chờ lớp trực', ds.find((b) => b.id === b1)?.cho_lop_truc === true, JSON.stringify(ds.find((b) => b.id === b1)));
  // 2. BCH duyệt thẳng bị chặn, có lý do thì được
  let r = await g('POST', `/bao-cao-lop/${b1}/duyet`, { dong: [], ghi_gio: true, gio: GIO }, BCH);
  chk('BCH duyệt khi lớp trực chưa kiểm tra bị chặn (409)', r.s === 409, r.s + ' ' + JSON.stringify(r.d));
  r = await g('POST', `/bao-cao-lop/${b1}/duyet`, { dong: [], ghi_gio: true, gio: GIO, khong_cho_ly_do: 'ab' }, BCH);
  chk('lý do quá ngắn bị chặn', r.s === 409, r.s);
  r = await g('POST', `/bao-cao-lop/${b1}/duyet`, { dong: [], ghi_gio: true, gio: GIO, khong_cho_ly_do: 'Sắp hết hạn, BCH đã đối chiếu' }, BCH);
  chk('BCH duyệt không chờ lớp trực (có lý do)', r.s === 200, JSON.stringify(r.d));
  let ct = (await g('GET', `/bao-cao-lop/${b1}`, null, BCH)).d;
  chk('lưu lý do duyệt không chờ', ct.duyet_khong_cho === 'Sắp hết hạn, BCH đã đối chiếu' && ct.trang_thai === 'da_duyet', JSON.stringify([ct.duyet_khong_cho, ct.trang_thai]));
  // 3. Hoàn tác xoá lý do
  r = await g('POST', `/bao-cao-lop/${b1}/hoan-tac`, {}, BCH); chk('BCH hoàn tác', r.s === 200, JSON.stringify(r.d));
  ct = (await g('GET', `/bao-cao-lop/${b1}`, null, BCH)).d;
  chk('hoàn tác: xoá lý do, về chờ duyệt, lại chờ lớp trực', ct.duyet_khong_cho === '' && ct.trang_thai === 'cho_duyet' && ct.cho_lop_truc === true, JSON.stringify([ct.duyet_khong_cho, ct.trang_thai, ct.cho_lop_truc]));
  // 4. Lớp trực kiểm tra: b1 khớp, b2 sai, b3 chưa kiểm tra, b4 khớp
  r = await g('POST', `/bao-cao-lop/${b1}/kiem-tra`, { ket_qua: 'dung' }, TR); chk('lớp trực bấm Khớp', r.s === 200, JSON.stringify(r.d));
  r = await g('POST', `/bao-cao-lop/${b2}/kiem-tra`, { ket_qua: 'sai', ghi_chu: 'Ngày 2 sổ ghi khác' }, TR); chk('lớp trực báo sai', r.s === 200);
  r = await g('POST', `/bao-cao-lop/${b4}/kiem-tra`, { ket_qua: 'dung' }, TR); chk('lớp trực bấm Khớp lớp 4', r.s === 200);
  ds = (await g('GET', `/bao-cao-lop?tuan_id=${tId}`, null, TR)).d;
  chk('đã khớp thì hết chờ lớp trực', ds.find((b) => b.id === b1)?.cho_lop_truc === false);
  // 5. Lớp trực duyệt cùng lúc: chỉ b1, b4
  r = await g('POST', '/bao-cao-lop/duyet-hang-loat', { tuan_id: tId }, TR);
  const daD = r.d.da_duyet || [];
  chk('lớp trực duyệt cùng lúc chỉ lớp đã khớp', r.s === 200 && daD.includes(L1) && daD.includes(L4) && !daD.includes(L2) && !daD.includes(L3), JSON.stringify(r.d));
  chk('bỏ qua lớp chưa kiểm tra và lớp báo sai', (r.d.bo_qua || []).some((x) => x.lop_id === L3) && (r.d.bo_qua || []).some((x) => x.lop_id === L2), JSON.stringify(r.d.bo_qua));
  // 6. BCH duyệt cùng lúc: bỏ qua b3 (chờ lớp trực) và b2 (báo sai)
  r = await g('POST', '/bao-cao-lop/duyet-hang-loat', { tuan_id: tId }, BCH);
  chk('BCH duyệt cùng lúc không duyệt lớp chờ lớp trực', r.s === 200 && !(r.d.da_duyet || []).includes(L3) && !(r.d.da_duyet || []).includes(L2), JSON.stringify(r.d).slice(0, 300));
  // 7. BCH duyệt riêng b2 (lớp trực đã báo sai, BCH sửa rồi duyệt) — không cần lý do vì lớp trực đã kiểm tra
  r = await g('POST', `/bao-cao-lop/${b2}/duyet`, { dong: [], ghi_gio: true, gio: GIO }, BCH);
  chk('BCH duyệt riêng lớp đã được lớp trực kiểm tra (sai sót)', r.s === 200, JSON.stringify(r.d));
  // 8. Lớp trực vẫn duyệt riêng b3 như trước (không bắt buộc bấm Khớp)
  r = await g('POST', `/bao-cao-lop/${b3}/duyet`, { dong: [], ghi_gio: true, gio: GIO }, TR);
  chk('lớp trực duyệt riêng như cũ', r.s === 200, JSON.stringify(r.d));
  ct = (await g('GET', `/bao-cao-lop/${b3}`, null, BCH)).d;
  chk('lớp trực duyệt thì không ghi lý do không chờ', ct.duyet_khong_cho === '', JSON.stringify(ct.duyet_khong_cho));

  console.log(`\n${ok} đạt, ${loi} lỗi`);
  process.exit(loi ? 1 : 0);
})().catch((e) => { console.error(e); process.exit(1); });
