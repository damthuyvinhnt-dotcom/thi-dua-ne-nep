// ĐỌC TỆP BẢNG TÍNH (1.105.0) cho Danh sách học sinh và Chất lượng thi: .xlsx (mọi trang tính), .csv, .txt.
// Chạy ngay trên trình duyệt, không gửi tệp đi đâu. Chỉ trả về chữ trong ô; việc hiểu nội dung nằm ở phanTich… bên dưới (không ghi gì vào hệ thống).
import { docXlsxTrang, docTepChu, tachDong } from './doc-ds-gvcn.js';

/** Tệp → [{ ten: tên trang tính, dong: [[ô, ô…], …] }]. */
export async function docTepBang(file) {
  const buf = await file.arrayBuffer(); const b = new Uint8Array(buf);
  if (b[0] === 0x50 && b[1] === 0x4B) return docXlsxTrang(buf); // xlsx là tệp nén zip
  if (b[0] === 0xD0 && b[1] === 0xCF) throw new Error('Đây là tệp Excel đời cũ (.xls) hoặc tệp có đặt mật khẩu. Mở bằng Excel, chọn Lưu thành → Excel Workbook (.xlsx), rồi chọn lại tệp.');
  return [{ ten: '', dong: tachDong(docTepChu(buf)) }];
}

export const khongDau = (s) => String(s ?? '').normalize('NFD').replace(/\p{M}/gu, '').replace(/đ/g, 'd').replace(/Đ/g, 'D').toLowerCase().replace(/\s+/g, ' ').trim();
const gon = (s) => khongDau(s).replace(/[^a-z0-9]/g, '');
const sachTen = (s) => String(s ?? '').normalize('NFC').replace(/[",;\t\r\n]+/g, ' ').replace(/\s+/g, ' ').trim().slice(0, 80);
/** "Lớp 10A01", "10 A 1" → "10A1"; không phải mã lớp → ''. */
export function maLop(s) { const m = /(?:^|[^0-9a-z])(1[0-2])\s*a\s*0?(\d{1,2})(?![0-9])/.exec(khongDau(s)); return m ? `${m[1]}A${Number(m[2])}` : ''; }
const MA_HS = /^([A-Z0-9]{2,6})-(\d{1,3})$/;
const chuanMaHs = (s) => { const m = MA_HS.exec(String(s ?? '').trim().toUpperCase()); return m ? `${m[1]}-${m[2].padStart(2, '0')}` : ''; };

/**
 * Danh sách học sinh của MỘT lớp.
 * cu: học sinh lớp đang có [{ma, ho_ten}]; soLon: số thứ tự lớn nhất từng dùng của lớp (kể cả em đã chuyển đi).
 * Tệp có cột mã dạng 10A1-05 thì theo mã. Không có thì khớp HỌ TÊN với danh sách đang có; em chưa có mới được cấp mã tiếp theo — không bao giờ đổi tên em khác.
 * Trả { ds: [{ma, ten}], tuCap: số mã máy tự cấp, khop: số em khớp theo tên, ganGiong: cặp tên chỉ khác dấu, boLopKhac, trang, loi }.
 */
export function phanTichDsHs(cacTrang, lop, cu = [], soLon = 0) {
  const coBang = cacTrang.filter((t) => t.dong.some((d) => d.some((o) => String(o).trim())));
  if (!coBang.length) return { ds: [], loi: 'Tệp không có dữ liệu.' };
  const cungTen = coBang.find((t) => maLop(t.ten) === lop);
  const cacLopTrang = [...new Set(coBang.map((t) => maLop(t.ten)).filter(Boolean))];
  if (!cungTen && cacLopTrang.length) return { ds: [], loi: `Các trang tính trong tệp là của lớp ${cacLopTrang.join(', ')}, không có lớp ${lop}.` };
  let doc = null;
  for (const t of cungTen ? [cungTen] : coBang) { const d = docTrang(t, lop); if (!doc || (!doc.hang.length && d.hang.length) || (!doc.hang.length && !doc.boLopKhac && d.boLopKhac)) doc = d; if (doc.hang.length) break; }
  if (!doc.hang.length) return { ds: [], loi: doc.boLopKhac ? `Tệp có ${doc.boLopKhac} học sinh nhưng không em nào thuộc lớp ${lop}. Kiểm tra lại ô chọn lớp ở phía trên.` : 'Không thấy cột Họ tên hoặc Mã HS. Dòng tiêu đề cần có ô ghi "Họ và tên" (và "Mã HS" nếu có).' };
  const coMa = doc.hang.some((h) => h.ma); const ds = []; const thay = new Set(); let tuCap = 0; let khop = 0; let trungMa = 0; let thieuMa = 0; const ganGiong = [];
  if (coMa) {
    for (const h of doc.hang) { if (!h.ma) { thieuMa++; continue; } if (thay.has(h.ma)) { trungMa++; continue; } thay.add(h.ma); ds.push({ ma: h.ma, ten: h.ten }); }
  } else {
    const con = cu.filter((c) => String(c.ho_ten || '').trim()); const thuong = (x) => sachTen(x).toLowerCase();
    const rut = (dk) => { const i = con.findIndex(dk); return i < 0 ? null : con.splice(i, 1)[0]; };
    const ghep = doc.hang.map((h) => rut((c) => thuong(c.ho_ten) === thuong(h.ten))); // lượt 1: đúng từng dấu
    doc.hang.forEach((h, i) => { if (ghep[i]) return; const c = rut((x) => khongDau(x.ho_ten) === khongDau(h.ten)); if (c) { ghep[i] = c; ganGiong.push(`${h.ten} ↔ ${c.ho_ten} (${c.ma})`); } }); // lượt 2: chỉ khác dấu
    const chuaTen = cu.length > 0 && cu.every((c) => !String(c.ho_ten || '').trim()); // lớp mới tạo mã, chưa có họ tên: ghép lần lượt theo thứ tự
    const maTrong = chuaTen ? cu.map((c) => c.ma).sort((a, b) => Number(a.split('-').pop()) - Number(b.split('-').pop())) : [];
    let so = Math.max(soLon, 0, ...cu.map((c) => Number(String(c.ma).split('-').pop()) || 0));
    for (const [i, h] of doc.hang.entries()) {
      const c = ghep[i];
      if (c) { khop++; ds.push({ ma: c.ma, ten: c.ho_ten }); } // giữ đúng tên đang lưu
      else { tuCap++; ds.push({ ma: maTrong.shift() || `${lop}-${String(++so).padStart(2, '0')}`, ten: h.ten }); }
    }
  }
  return { ds, tuCap, khop, ganGiong, trungMa, thieuMa, boLopKhac: doc.boLopKhac, trang: doc.ten, soTrang: coBang.length, loi: '' };
}

function docTrang(t, lop) {
  const laTen = (o) => /^(ho( va)?( chu)?( dem)?( va)? ?ten( hoc sinh| hs)?|ten hoc sinh|ho ten hs)$/.test(khongDau(o).replace(/[^a-z ]/g, '').trim());
  const laMa = (o) => /^(ma(hs|hocsinh|so|sohs|sohocsinh)?)$/.test(gon(o));
  let iTen = -1; let iTen2 = -1; let iMa = -1; let iLop = -1; let bd = -1;
  for (let i = 0; i < Math.min(t.dong.length, 30); i++) {
    const d = t.dong[i]; const ten = d.findIndex(laTen); const ma = d.findIndex(laMa); const ho = d.findIndex((o) => /^ho( va)?( ten)? (dem|lot)$|^ho$/.test(khongDau(o)));
    if (ten < 0 && ma < 0 && ho < 0) continue;
    bd = i + 1; iMa = ma; iLop = d.findIndex((o) => gon(o) === 'lop');
    if (ho >= 0) { iTen = ho; iTen2 = d.findIndex((o, j) => j > ho && khongDau(o) === 'ten'); } else iTen = ten;
    // ô "Họ và tên" gộp hai cột: cột kế bên không có tiêu đề mà chứa chữ (tên gọi)
    if (ho < 0 && ten >= 0 && !String(d[ten + 1] ?? '').trim()) { const sau = t.dong.slice(bd, bd + 8).map((r) => String(r[ten + 1] ?? '').trim()).filter(Boolean); if (sau.length && sau.every((o) => /^\p{L}[\p{L}\p{M}'’. ]*$/u.test(o))) iTen2 = ten + 1; }
    break;
  }
  const mau = t.dong.slice(Math.max(bd, 0));
  const cotMa = [...new Set([iMa, ...Array.from({ length: Math.max(0, ...mau.map((d) => d.length)) }, (_, j) => j)])].filter((j) => j >= 0).find((j) => mau.some((d) => chuanMaHs(d[j]))) ?? -1;
  if (bd < 0 && cotMa < 0) return { ten: t.ten, hang: [], boLopKhac: 0 };
  if (iTen < 0 && cotMa >= 0) iTen = cotMa + 1; // chỉ có hai cột Mã – Họ tên, không có tiêu đề họ tên
  const hang = []; let boLopKhac = 0;
  for (const d of mau) {
    const ma = cotMa >= 0 ? chuanMaHs(d[cotMa]) : '';
    const ten = sachTen([d[iTen], iTen2 >= 0 ? d[iTen2] : ''].filter(Boolean).join(' '));
    if (!ma && (!/\p{L}{2}/u.test(ten) || /\d/.test(ten) || !/\s/.test(ten) || laTen(ten) || /^(tong|cong|nguoi lap|giao vien|hieu truong|danh sach|ngay|gvcn|xac nhan)\b/.test(khongDau(ten)))) continue; // dòng trống, dòng cộng, chữ ký
    const l = (ma && maLop(ma.split('-')[0])) || (iLop >= 0 ? maLop(d[iLop]) : '');
    if (l && l !== lop) { boLopKhac++; continue; }
    hang.push({ ma, ten });
  }
  return { ten: t.ten, hang, boLopKhac };
}

// ---------------------------------------------------------------- CHẤT LƯỢNG THI
const MON = { toan: 'TOAN', van: 'VAN', nguvan: 'VAN', anh: 'ANH', tanh: 'ANH', tienganh: 'ANH', anhvan: 'ANH', ngoaingu: 'ANH', nn: 'ANH', li: 'LI', ly: 'LI', vatli: 'LI', vatly: 'LI', hoa: 'HOA', hoahoc: 'HOA', sinh: 'SINH', sinhhoc: 'SINH', su: 'SU', lichsu: 'SU', dia: 'DIA', diali: 'DIA', dialy: 'DIA', gdcd: 'GDCD', ktpl: 'GDCD', gdktpl: 'GDCD', gdktvapl: 'GDCD', giaoduckinhtevaphapluat: 'GDCD', giaoduckinhtephapluat: 'GDCD', tin: 'TIN', tinhoc: 'TIN', cn: 'CN', congnghe: 'CN' };
const monCua = (o) => MON[gon(o).replace(/^mon/, '')] || MON[gon(o).replace(/^(diemtb|dtb|tb|diem)(mon)?/, '')] || '';
/** Ô điểm → { v: '7.85' } | { trong: true } | { sai: 'chữ trong ô' }. Excel hay lưu 7.8499999 nên làm tròn 2 số. */
function oDiem(o) {
  const s = String(o ?? '').trim(); if (!s || /^[-–—x]$/i.test(s)) return { trong: true };
  const n = Number(s.replace(',', '.')); if (!Number.isFinite(n) || n < 0 || n > 10) return { sai: s };
  return { v: (Math.round((n + 1e-9) * 100) / 100).toFixed(2) };
}
/**
 * Bảng điểm TB môn → { lop: { '10A1': { TOAN: '7.85' } }, tb: { '10|TOAN': '7.02' }, nghi: ['10A1|TOAN'], canhBao: [] }.
 * Nhận theo TÊN lớp và TÊN môn ở dòng tiêu đề, nên thứ tự cột, thứ tự lớp, số trang tính đều tuỳ ý. Cột "Xếp thứ" bỏ qua. Ô trống không đưa vào kết quả.
 */
export function phanTichDiemMon(cacTrang, dsLop) {
  const kq = { lop: {}, tb: {}, nghi: [], canhBao: [] }; const hopLe = new Set(dsLop); const la = new Set();
  for (const t of cacTrang) {
    const noi = cacTrang.length > 1 && t.ten ? `Trang "${t.ten}": ` : ''; let cot = null; let khoi = new Set(); let cacO = [];
    const xetHang = () => { // cột toàn số nguyên 1, 2, 3…: nhiều khả năng là cột xếp thứ chứ không phải điểm
      for (const m of new Set(cacO.map((x) => x.m))) { const v = cacO.filter((x) => x.m === m); if (v.length >= 4 && v.every((x) => Number.isInteger(Number(x.v))) && new Set(v.map((x) => x.v)).size > 2) { kq.nghi.push(...v.map((x) => `${x.l}|${m}`)); kq.canhBao.push(`${noi}cột ${m} toàn số nguyên, có thể là cột xếp thứ. Kiểm tra lại các ô tô vàng.`); } }
      cacO = [];
    };
    for (const d of t.dong) {
      const mon = d.map(monCua); const l = d.map(maLop).find(Boolean) || '';
      if (!l && new Set(mon.filter(Boolean)).size >= 2) {
        xetHang(); cot = new Map(); khoi = new Set(); const lap = new Set();
        mon.forEach((m, j) => { if (!m) return; if (cot.has(m)) lap.add(m); else cot.set(m, j); });
        if (lap.size) kq.canhBao.push(`${noi}môn ${[...lap].join(', ')} có nhiều cột, máy lấy cột đầu tiên.`);
        continue;
      }
      if (!cot) continue;
      if (l) {
        if (!hopLe.has(l)) { la.add(l); continue; }
        const k = l.slice(0, 2); khoi.add(k);
        if (kq.lop[l]) { kq.canhBao.push(`${noi}lớp ${l} có hai dòng điểm, máy lấy dòng đầu tiên.`); continue; }
        const o = (kq.lop[l] = {});
        for (const [m, j] of cot) { const x = oDiem(d[j]); if (x.v) { o[m] = x.v; cacO.push({ l, m, v: x.v }); } else if (x.sai) kq.canhBao.push(`${noi}lớp ${l}, môn ${m}: ô ghi "${x.sai.slice(0, 20)}" không phải điểm 0–10, bỏ qua.`); }
      } else if (d.some((o) => /^(diem )?(tb|trung binh)( cong)?( mon| khoi| chung| toan khoi)?( 1[0-2])?$/.test(khongDau(o)))) {
        if (khoi.size === 1) for (const [m, j] of cot) { const x = oDiem(d[j]); if (x.v) kq.tb[`${[...khoi][0]}|${m}`] ??= x.v; }
        khoi = new Set();
      }
    }
    xetHang();
  }
  if (la.size) kq.canhBao.push(`Bỏ qua lớp không có trong hệ thống: ${[...la].join(', ')}.`);
  for (const l of Object.keys(kq.lop)) if (!Object.keys(kq.lop[l]).length) delete kq.lop[l];
  return kq;
}
