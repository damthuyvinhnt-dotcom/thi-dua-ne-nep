'use strict';
// 1.96.0 — CÙNG một số liệu nhập bằng các lối khác nhau (cán sự → duyệt, duyệt cùng lúc, BCH bảng học tập, BCH ghi riêng, lớp nhập theo tên / số lượng)
// phải ra CÙNG điểm, và cùng chặn / nhắc khi nhập sai. Chạy trên bản DEMO mới tạo: node tests/dong-nhat-nhap.js [http://localhost:3001]
const BASE = process.argv[2] || 'http://localhost:3001';
let ok = 0; let loi = 0;
const chk = (ten, dk, ct = '') => { if (dk) ok++; else { loi++; console.log('✖', ten, typeof ct === 'string' ? ct : JSON.stringify(ct)); } };
async function g(m, p, b, h = {}) {
  const r = await fetch(BASE + '/api' + p, { method: m, headers: { 'Content-Type': 'application/json', ...h }, body: b ? JSON.stringify(b) : undefined });
  const t = await r.text(); let d; try { d = JSON.parse(t); } catch { d = t; }
  return { s: r.status, d, ck: (r.headers.get('set-cookie') || '').split(';')[0] };
}
const cong = (iso, n) => { const d = new Date(`${iso}T12:00:00`); d.setDate(d.getDate() + n); return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`; };
(async () => {
  const ad = { cookie: (await g('POST', '/dang-nhap', { ten_dang_nhap: 'admin', mat_khau: 'Demo12345' })).ck };
  const nay = cong(new Date().toISOString().slice(0, 10), 0);
  const tuans = (await g('GET', '/tuan', null, ad)).d;
  const ds = tuans.filter((t) => t.den_ngay < nay && !t.khoa).sort((a, b) => b.so_tuan - a.so_tuan);
  // tuần đã qua, chưa khoá, chưa có số liệu
  let t = null; for (const x of ds) { const gn = (await g('GET', `/ghi-nhan?tuan_id=${x.id}`, null, ad)).d; if (Array.isArray(gn) && !gn.length) { t = x; break; } }
  if (!t) { console.log('✖ không có tuần trống để thử', ds.map((x) => x.so_tuan)); process.exit(1); }
  const L = ['11A1', '11A2', '11A3', '11A4']; const N = t.tu_ngay; const N2 = cong(N, 1);
  const GIO = { tong_gio: 28, gio_tot: 20, gio_kha: 6, gio_tb: 1, gio_yeu: 1 };
  // số liệu mẫu: phê bình 6 lượt (bậc 5–10), bỏ giờ 1, điểm 10: 5 lượt, điểm 8–9: 3
  const DONG = [{ ma_loi: 'PHE_BINH_SDB', ngay: N, stt: [1, 2], so_lan: 3 }, { ma_loi: 'BO_GIO', ngay: N, stt: [3] }, { ma_loi: 'DIEM_10', ngay: N2, stt: [1, 2, 3, 4, 5] }, { ma_loi: 'DIEM_8_9', ngay: N2, stt: [4, 5, 6] }];
  const cs = async (lop) => { const r = await g('POST', '/can-su/nhap-thu', { lop_id: lop }, ad); return { 'X-Can-Su': r.d.t }; };
  const luu = async (lop, b) => g('PUT', '/can-su/bao-cao', { tuan_id: t.id, ...b }, await cs(lop));
  // 1) cán sự gửi → duyệt riêng   2) cán sự gửi → duyệt cùng lúc
  const b1 = await luu(L[0], { dong: DONG, gio: GIO, gui: true }); chk('cán sự gửi', b1.s === 200, b1.d);
  const d1 = await g('POST', `/bao-cao-lop/${b1.d.id}/duyet`, { ghi_gio: true }, ad); chk('duyệt riêng', d1.s === 200, d1.d);
  const b2 = await luu(L[1], { dong: DONG, gio: GIO, gui: true });
  const b5 = await luu('12A1', { dong: DONG, gio: { ...GIO, gio_kha: 5 }, gui: true }); chk('gửi lệch vẫn gửi được (đã xác nhận trên trang)', b5.s === 200, b5.d);
  const h = await g('POST', '/bao-cao-lop/duyet-hang-loat', { tuan_id: t.id }, ad);
  chk('duyệt cùng lúc: lớp khớp được duyệt', h.d.da_duyet?.includes(L[1]), h.d); chk('duyệt cùng lúc: lớp lệch giờ để lại', h.d.bo_qua?.some((x) => x.lop_id === '12A1' && /chưa khớp/.test(x.ly_do)), h.d);
  // 3) BCH bảng học tập (theo STT, mỗi lượt một lần lưu)   4) BCH ghi riêng từng học sinh, gõ số lượt
  const lo = (lop, ngay, dong) => g('POST', '/ghi-nhan/lo', { tuan_id: t.id, ngay, nhom: 'hoctap', cho_phep_trung: true, dong: dong.map((d) => ({ lop_id: lop, ...d })) }, ad);
  await lo(L[2], N, [{ ma_loi: 'PHE_BINH_SDB', so_luong: 6 }, { ma_loi: 'BO_GIO', stt: [3] }]);
  await lo(L[2], N2, [{ ma_loi: 'DIEM_10', stt: [1, 2, 3, 4, 5] }, { ma_loi: 'DIEM_8_9', stt: [4, 5, 6] }]);
  for (const d of DONG) for (const n of d.stt) { const r = await g('POST', '/ghi-nhan', { tuan_id: t.id, lop_id: L[3], ma_loi: d.ma_loi, hs_ma: `${L[3]}-${String(n).padStart(2, '0')}`, so_luong: d.so_lan || 1, ngay: d.ngay }, ad); if (r.s !== 200) chk('ghi riêng', false, r.d); }
  for (const l of L.slice(2)) chk(`giờ học ${l}`, (await g('PUT', '/hoc-tap-tuan', { tuan_id: t.id, lop_id: l, ...GIO, nop_so_dung_han: 1, ke_khai_sai: 0 }, ad)).s === 200);
  const kq = (await g('GET', `/tong-hop/tuan/${t.id}`, null, ad)).d.ds.filter((x) => L.includes(x.lop_id));
  const tho = kq.map((x) => x.hoctap_ct.tong_tho); chk('4 lối học tập ra cùng tổng điểm (A − B + C)', tho.length === 4 && new Set(tho).size === 1, kq.map((x) => [x.lop_id, x.hoctap_ct.tru, x.hoctap_ct.cong]));
  chk('đúng công thức: 100 − (5+10+0,5+1) + (6+1,5+60+12)', tho[0] === 163, tho);
  const p1 = (await g('GET', `/phieu-hoc-tap?tuan_id=${t.id}&lop_id=${L[0]}`, null, ad)).d; chk('phiếu chính thức cùng tổng', p1.tong_tho === tho[0], p1);
  // nề nếp: theo tên = theo số lượng
  for (const n of [1, 2]) await g('POST', '/ghi-nhan', { tuan_id: t.id, lop_id: L[0], ma_loi: 'MUON_KP', hs_ma: `${L[0]}-0${n}`, so_luong: 2, ngay: N }, ad);
  await g('PUT', '/ghi-nhan/so-luong', { tuan_id: t.id, dong: [{ lop_id: L[1], ma_loi: 'MUON_KP', so_luong: 4 }] }, ad);
  await g('POST', '/ghi-nhan/lo', { tuan_id: t.id, dong: [{ lop_id: L[2], ma_loi: 'MUON_KP', so_luong: 4 }] }, ad);
  const nn = (await g('GET', `/tong-hop/tuan/${t.id}`, null, ad)).d.ds.filter((x) => L.slice(0, 3).includes(x.lop_id)).map((x) => x.nenep); chk('nề nếp 3 lối cùng điểm', new Set(nn).size === 1 && nn[0] === 92, nn);
  // cùng chặn nhập sai
  const cung = async (ten, ds2) => { const r = await Promise.all(ds2); chk(ten, r.every((x) => x.s === 400), r.map((x) => [x.s, x.d.loi || x.d.error || x.d])); };
  const M = 'BO_GIO'; const lop = '12A2';
  await cung('số lượt lẻ bị chặn ở mọi lối', [g('POST', '/ghi-nhan', { tuan_id: t.id, lop_id: lop, ma_loi: M, so_luong: 1.5 }, ad), lo(lop, '', [{ ma_loi: M, so_luong: 1.5 }]), luu(lop, { dong: [{ ma_loi: M, ngay: N, stt: [1], so_lan: 1.5 }] }), g('PUT', '/ghi-nhan/so-luong', { tuan_id: t.id, dong: [{ lop_id: lop, ma_loi: 'MUON_KP', so_luong: 1.5 }] }, ad)]);
  await cung('4 loại lớn hơn tổng giờ bị chặn ở mọi lối', [g('PUT', '/hoc-tap-tuan', { tuan_id: t.id, lop_id: lop, ...GIO, gio_kha: 9 }, ad), luu(lop, { dong: [], gio: { ...GIO, gio_kha: 9 } }), g('PUT', `/bao-cao-lop/${b5.d.id}`, { gio: { ...GIO, gio_kha: 9 } }, ad)]);
  const LE = { tong_gio: 28, gio_tot: 20.5, gio_kha: 5.5, gio_tb: 1, gio_yeu: 1 };
  await cung('giờ học lẻ bị chặn ở mọi lối', [g('PUT', '/hoc-tap-tuan', { tuan_id: t.id, lop_id: lop, ...LE }, ad), g('PUT', '/hoc-tap-tuan', { tuan_id: t.id, lop_id: lop, ...GIO, tong_gio: 28.5 }, ad), luu(lop, { dong: [], gio: LE }), g('PUT', `/bao-cao-lop/${b5.d.id}`, { gio: LE }, ad), g('POST', `/bao-cao-lop/${b5.d.id}/duyet`, { ghi_gio: true, gio: LE }, ad)]);
  const nayT = tuans.find((x) => x.tu_ngay <= nay && nay < x.den_ngay);
  if (nayT && !nayT.khoa) { const m = cong(nay, 1); await cung('ngày chưa đến bị chặn ở mọi lối', [g('POST', '/ghi-nhan', { tuan_id: nayT.id, lop_id: lop, ma_loi: M, ngay: m }, ad), g('POST', '/ghi-nhan/lo', { tuan_id: nayT.id, ngay: m, nhom: 'hoctap', dong: [{ lop_id: lop, ma_loi: M, so_luong: 1 }] }, ad), g('PUT', '/can-su/bao-cao', { tuan_id: nayT.id, dong: [{ ma_loi: M, ngay: m, stt: [1] }] }, await cs(lop))]); }
  if (t.lop_truc !== lop) { if (t.lop_truc) await cung('lỗi chỉ của lớp trực bị chặn ở mọi lối', [g('POST', '/ghi-nhan', { tuan_id: t.id, lop_id: lop, ma_loi: 'KHONG_HT_TRUC' }, ad), g('POST', '/ghi-nhan/lo', { tuan_id: t.id, dong: [{ lop_id: lop, ma_loi: 'KHONG_HT_TRUC', so_luong: 1 }] }, ad), g('PUT', '/ghi-nhan/so-luong', { tuan_id: t.id, dong: [{ lop_id: lop, ma_loi: 'KHONG_HT_TRUC', so_luong: 1 }] }, ad)]); }
  // nhắc trùng
  const n1 = await g('POST', '/ghi-nhan', { tuan_id: t.id, lop_id: L[0], ma_loi: 'BO_GIO', so_luong: 1 }, ad); chk('ghi thêm không tên khi đã có → nhắc', /trước đó đã có 1 lượt/.test(n1.d.nhac || ''), n1.d);
  const n2 = await g('POST', '/ghi-nhan', { tuan_id: t.id, lop_id: lop, ma_loi: 'BO_GIO', so_luong: 1 }, ad); chk('ghi lần đầu → không nhắc', n2.s === 200 && !n2.d.nhac, n2.d);
  const b6 = await luu(lop, { dong: [{ ma_loi: M, ngay: N, stt: [1] }], gio: GIO, gui: true }); const d6 = await g('POST', `/bao-cao-lop/${b6.d.id}/duyet`, { ghi_gio: true }, ad); chk('duyệt: nhắc dòng BCH ghi không tên', d6.d.nhac?.some((x) => /không rõ tên/.test(x)), d6.d);
  await g('PUT', '/ghi-nhan/so-luong', { tuan_id: t.id, dong: [{ lop_id: lop, ma_loi: 'DT_TRONG_GIO', so_luong: 1 }] }, ad);
  const dt = await g('POST', '/ghi-nhan', { tuan_id: t.id, lop_id: lop, ma_loi: 'DIEN_THOAI', hs_ma: `${lop}-01`, ngay: N }, ad); chk('điện thoại: bên kia không tên → nhắc', /điện thoại/.test(dt.d.nhac || ''), dt.d);
  // tạm tính theo cờ nộp sổ muộn
  await g('PUT', '/hoc-tap-tuan', { tuan_id: t.id, lop_id: lop, ...GIO, nop_so_dung_han: 0 }, ad);
  const tt = await g('POST', `/bao-cao-lop/${b6.d.id}/tam-tinh`, {}, ad); chk('phiếu tạm tính xét nộp sổ muộn', !!tt.d.canh_bao && tt.d.diem === null, tt.d.canh_bao);
  const vp = { ky_thi: 'hk1', lop_id: lop, hs_ma: `${lop}-02`, ho_ten: 'Thử', loai: 'quy_che' };
  const v1 = await g('POST', '/vi-pham-thi', vp, ad); const v2 = await g('POST', '/vi-pham-thi', vp, ad); chk('vi phạm thi: lần đầu không nhắc, lần hai nhắc', v1.d.nhac?.length === 0 && v2.d.nhac?.length === 1, [v1.d, v2.d]);
  const ld = { ngay: N, hoc_ky: 1, lop_id: lop, noi_dung: 'Quét sân' }; const l1 = await g('POST', '/lao-dong', ld, ad); const l2 = await g('POST', '/lao-dong', ld, ad); chk('lao động giống hệt bị chặn', l1.s === 200 && l2.s === 409, [l1.d, l2.d]);
  // 1.97.0 điện thoại: cùng em, cùng ngày ở mục kia → hỏi; xác nhận lần khác → ghi
  const L5 = '10A2'; const k1 = { dien_thoai_lan_khac: true }; const hoi = (x) => x.s === 409 && x.d.hoi === 'dien_thoai' && x.d.ds?.length === 1;
  const diemL = async () => { const x = (await g('GET', `/tong-hop/tuan/${t.id}`, null, ad)).d.ds.find((y) => y.lop_id === L5); return [x.nenep, x.hoctap_ct.tru]; };
  const nn1 = { tuan_id: t.id, lop_id: L5, ma_loi: 'DT_TRONG_GIO', hs_ma: `${L5}-01`, ngay: N };
  const dtB = await luu(L5, { dong: [{ ma_loi: 'DIEN_THOAI', ngay: N, stt: [1], so_lan: 2 }], gio: GIO, gui: true });
  await g('POST', '/ghi-nhan', { ...nn1, so_luong: 2 }, ad);
  const hl = await g('POST', '/bao-cao-lop/duyet-hang-loat', { tuan_id: t.id }, ad); chk('điện thoại: duyệt cùng lúc để lại lớp', hl.d.bo_qua?.some((x) => x.lop_id === L5 && /điện thoại/.test(x.ly_do)), hl.d);
  const dA = await g('POST', `/bao-cao-lop/${dtB.d.id}/duyet`, { ghi_gio: true }, ad); chk('điện thoại: duyệt → hỏi, chưa ghi', hoi(dA) && (await diemL())[1] < 20, dA.d);
  const dB = await g('POST', `/bao-cao-lop/${dtB.d.id}/duyet`, { ghi_gio: true, ...k1 }, ad); const d4 = await diemL(); chk('điện thoại: lần khác → 4 lượt trừ 40 điểm', dB.s === 200 && d4[0] === 80 && d4[1] >= 20 && d4[1] < 30, [dB.d, d4]);
  const sA = await g('POST', `/bao-cao-lop/${dtB.d.id}/sua-sau-duyet`, { ly_do: 'thử' }, ad); chk('sửa sau duyệt → hỏi, số đã ghi giữ nguyên', hoi(sA) && (await diemL())[1] === d4[1], sA.d);
  chk('sửa sau duyệt: xác nhận → ghi, không nhân đôi', (await g('POST', `/bao-cao-lop/${dtB.d.id}/sua-sau-duyet`, { ly_do: 'thử', ...k1 }, ad)).s === 200 && (await diemL())[1] === d4[1]);
  chk('ghi riêng: "cho phép ghi trùng" vẫn hỏi', hoi(await g('POST', '/ghi-nhan', { ...nn1, cho_phep_trung: true }, ad)));
  chk('ghi riêng: xác nhận → ghi', (await g('POST', '/ghi-nhan', { ...nn1, cho_phep_trung: true, ...k1 }, ad)).s === 200 && (await diemL())[0] === 70);
  const loDt = { tuan_id: t.id, ngay: N, nhom: 'hoctap', cho_phep_trung: true, dong: [{ lop_id: L5, ma_loi: 'DIEN_THOAI', stt: [1] }] };
  chk('bảng học tập: hỏi rồi ghi', hoi(await g('POST', '/ghi-nhan/lo', loDt, ad)) && (await g('POST', '/ghi-nhan/lo', { ...loDt, ...k1 }, ad)).s === 200);
  chk('khác ngày / em khác: không hỏi', (await g('POST', '/ghi-nhan', { ...nn1, ngay: N2 }, ad)).s === 200 && (await g('POST', '/ghi-nhan', { ...nn1, hs_ma: `${L5}-02` }, ad)).s === 200);
  // 1.98.0 xoá giờ học nhập nhầm
  const xg = (l, h = ad) => g('DELETE', `/hoc-tap-tuan?tuan_id=${t.id}&lop_id=${l}`, null, h); const gh = async (l) => (await g('GET', `/hoc-tap-tuan?tuan_id=${t.id}`, null, ad)).d.find((x) => x.lop_id === l);
  const dm = async (l) => JSON.stringify((await g('GET', `/tong-hop/tuan/${t.id}`, null, ad)).d.ds.find((x) => x.lop_id === l)); const L6 = '10A6';
  const tr0 = await dm(L6); await g('PUT', '/hoc-tap-tuan', { tuan_id: t.id, lop_id: L6, ...GIO }, ad); const tr1 = await dm(L6); const x1 = await xg(L6);
  chk('xoá giờ: về chưa nhập, điểm như trước khi nhập', x1.s === 200 && !(await gh(L6)) && tr1 !== tr0 && (await dm(L6)) === tr0, x1.d); chk('xoá lần hai: báo chưa có', (await xg(L6)).s === 404);
  chk('xoá giờ: chưa đăng nhập bị chặn', (await xg(L5, {})).s === 401);
  chk('giờ đúng theo báo cáo đã duyệt: không xoá', (await xg(L5)).s === 409 && (await gh(L5)).tong_gio === 28);
  await g('PUT', '/hoc-tap-tuan', { tuan_id: t.id, lop_id: L5, ...GIO, tong_gio: 30, nop_so_dung_han: 0 }, ad); const x2 = await xg(L5); const s2 = await gh(L5);
  chk('BCH sửa tay rồi xoá: về báo cáo đã duyệt', x2.s === 200 && x2.d.con_lai?.tong_gio === 28 && s2.tong_gio === 28 && s2.nop_so_dung_han === 1, x2.d);
  console.log(`\nĐồng nhất nhập: ${ok} đạt, ${loi} lỗi (tuần ${t.so_tuan})`); process.exit(loi ? 1 : 0);
})();
