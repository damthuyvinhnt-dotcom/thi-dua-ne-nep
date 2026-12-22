'use strict';
// MODULE NÉN ẢNH CŨ (1.82.0, sếp chốt 17/12/2026: mức C — giữ nguyên kích thước điểm ảnh, JPEG chất lượng 0,7).
// Ổ dữ liệu trên host chỉ 1 GB, ảnh sổ đầu bài chiếm gần hết. Quản trị viên bấm nén ở mục Nhật ký & sao lưu:
// trình duyệt tải từng ảnh về, nén lại, gửi lên; máy chủ CHỈ thay phần dữ liệu ảnh khi ảnh mới
//   - là JPEG, cùng chiều rộng × chiều cao với ảnh cũ (để ảnh cắt theo ngày, chiều xoay đã nhớ vẫn đúng),
//   - nhỏ hơn ảnh cũ ít nhất 15 %.
// Không đụng số liệu, không đổi id, loại ảnh, báo cáo, tuần. Ảnh đã xử lý ghi vào bảng anh_da_nen để không nén hai lần.
const fs = require('node:fs');
const path = require('node:path');
const db = require('../db');
const { HttpError } = require('../http');
const { ghiNhatKy } = require('../tienich');

const BANG = ['anh_bao_cao', 'anh_nen_nep', 'tai_lieu_anh', 'anh_vi_pham_thi', 'anh_chat_luong', 'anh_minh_chung_dh'];
const CO_DA_XOA = new Set(['anh_bao_cao', 'anh_nen_nep', 'anh_vi_pham_thi', 'anh_chat_luong', 'anh_minh_chung_dh']);
const SQLITE = db.kieu === 'sqlite';

db.exec(`CREATE TABLE IF NOT EXISTS anh_da_nen (bang TEXT NOT NULL, anh_id INTEGER NOT NULL, kb_truoc INTEGER NOT NULL DEFAULT 0,
  kb_sau INTEGER NOT NULL DEFAULT 0, luc TEXT NOT NULL DEFAULT (datetime('now','localtime')), PRIMARY KEY (bang, anh_id))`);

const coBang = (t) => !!db.get("SELECT 1 x FROM sqlite_master WHERE type='table' AND name = ?", t);
const bangCo = () => (SQLITE ? BANG.filter(coBang) : BANG);
const kiemBang = (t) => { if (!BANG.includes(t)) throw new HttpError(400, 'Bảng ảnh không hợp lệ'); return t; };
const dieuKien = (t) => `${CO_DA_XOA.has(t) ? 'a.da_xoa = 0 AND ' : ''}a.mime = 'image/jpeg' AND NOT EXISTS (SELECT 1 FROM anh_da_nen d WHERE d.bang = '${t}' AND d.anh_id = a.id)`;

/** Đọc chiều rộng, chiều cao của ảnh JPEG từ đoạn SOF. Không đọc được → null. */
function coJpeg(buf) {
  if (!buf || buf.length < 4 || buf[0] !== 0xff || buf[1] !== 0xd8) return null;
  let i = 2;
  while (i + 9 < buf.length) {
    if (buf[i] !== 0xff) { i++; continue; }
    const m = buf[i + 1];
    if (m === 0xd8 || m === 0x01 || (m >= 0xd0 && m <= 0xd7) || m === 0xff) { i += m === 0xff ? 1 : 2; continue; }
    const len = buf.readUInt16BE(i + 2);
    if ((m >= 0xc0 && m <= 0xc3) || (m >= 0xc5 && m <= 0xc7) || (m >= 0xc9 && m <= 0xcb) || (m >= 0xcd && m <= 0xcf)) return { h: buf.readUInt16BE(i + 5), w: buf.readUInt16BE(i + 7) };
    i += 2 + len;
  }
  return null;
}
/** Ảnh có ghi chiều xoay EXIF thì bỏ qua (nén lại sẽ làm đổi chiều hiển thị). */
function coExifXoay(buf) {
  const dau = buf.subarray(0, Math.min(buf.length, 65536));
  const k = dau.indexOf('Exif\0\0', 0, 'latin1');
  if (k < 0) return false;
  const tiff = k + 6; const le = dau.toString('latin1', tiff, tiff + 2) === 'II';
  const u16 = (o) => (le ? dau.readUInt16LE(o) : dau.readUInt16BE(o)); const u32 = (o) => (le ? dau.readUInt32LE(o) : dau.readUInt32BE(o));
  try {
    const ifd = tiff + u32(tiff + 4); const n = u16(ifd);
    for (let j = 0; j < n; j++) { const e = ifd + 2 + j * 12; if (u16(e) === 0x0112) return u16(e + 8) > 1; }
  } catch { return true; } // EXIF lạ: để nguyên cho chắc
  return false;
}

function tinhHinh() {
  const ds = bangCo().map((t) => {
    const con = db.get(`SELECT COUNT(*) n, COALESCE(SUM(LENGTH(a.du_lieu)), 0) b FROM ${t} a WHERE ${dieuKien(t)}`);
    const xong = db.get('SELECT COUNT(*) n, COALESCE(SUM(kb_truoc), 0) t, COALESCE(SUM(kb_sau), 0) s FROM anh_da_nen WHERE bang = ?', t);
    return { bang: t, con_lai: con.n, mb_con_lai: +(con.b / 1048576).toFixed(1), da_xu_ly: xong.n, mb_bot: +((xong.t - xong.s) / 1024).toFixed(1) };
  });
  const o = { bang: ds };
  if (SQLITE) {
    const ps = db.get('PRAGMA page_size').page_size; const pc = db.get('PRAGMA page_count').page_count; const fl = db.get('PRAGMA freelist_count').freelist_count;
    let trong = 0; try { const st = fs.statfsSync(path.dirname(db.file)); trong = st.bavail * st.bsize; } catch { /* bỏ qua */ }
    o.mb_tep = +((ps * pc) / 1048576).toFixed(1); o.mb_cho_trong_trong_tep = +((ps * fl) / 1048576).toFixed(1); o.mb_o_con_trong = +(trong / 1048576).toFixed(0);
  }
  return o;
}

function register(r) {
  r.get('/api/nen-anh/tinh-hinh', { roles: [] }, () => tinhHinh());

  r.get('/api/nen-anh/ds', { roles: [] }, ({ query }) => {
    const lim = Math.min(Math.max(Number(query.gioi_han) || 20, 1), 50);
    for (const t of bangCo()) {
      const ds = db.all(`SELECT a.id, LENGTH(a.du_lieu) AS bytes FROM ${t} a WHERE ${dieuKien(t)} ORDER BY a.id LIMIT ?`, lim);
      if (ds.length) return ds.map((x) => ({ bang: t, id: x.id, bytes: x.bytes }));
    }
    return [];
  });

  r.get('/api/nen-anh/tep', { roles: [] }, ({ query }) => {
    const t = kiemBang(String(query.bang || ''));
    const a = db.get(`SELECT mime, du_lieu FROM ${t} WHERE id = ?`, Number(query.id));
    if (!a) throw new HttpError(404, 'Không tìm thấy ảnh');
    return { __raw: { type: a.mime, body: Buffer.from(a.du_lieu) } };
  });

  // Trình duyệt gửi ảnh đã nén (hoặc bo_qua = true khi không nén được / không có lợi). Máy chủ tự kiểm tra lại rồi mới thay.
  r.post('/api/nen-anh/thay', { roles: [], bodyMax: 12 * 1024 * 1024 }, ({ body }) => {
    const t = kiemBang(String(body.bang || '')); const id = Number(body.id);
    const a = db.get(`SELECT mime, du_lieu FROM ${t} WHERE id = ?`, id);
    if (!a) throw new HttpError(404, 'Không tìm thấy ảnh');
    const cu = Buffer.from(a.du_lieu);
    const danhDau = (sau, kq) => { db.run('INSERT OR REPLACE INTO anh_da_nen (bang, anh_id, kb_truoc, kb_sau) VALUES (?,?,?,?)', t, id, Math.round(cu.length / 1024), Math.round(sau / 1024)); return { ket_qua: kq, truoc: cu.length, sau }; };
    if (body.bo_qua || a.mime !== 'image/jpeg' || coExifXoay(cu)) return danhDau(cu.length, 'giu_nguyen');
    const moi = Buffer.from(String(body.anh || ''), 'base64');
    const c1 = coJpeg(cu); const c2 = coJpeg(moi);
    if (!c1 || !c2 || c1.w !== c2.w || c1.h !== c2.h) return danhDau(cu.length, 'giu_nguyen');
    if (moi.length > cu.length * 0.85) return danhDau(cu.length, 'giu_nguyen');
    db.tx(() => { db.run(`UPDATE ${t} SET du_lieu = ? WHERE id = ?`, moi, id); danhDau(moi.length); });
    return { ket_qua: 'da_nen', truoc: cu.length, sau: moi.length };
  });

  r.post('/api/nen-anh/ghi-nhat-ky', { roles: [] }, ({ user, body }) => {
    ghiNhatKy(user, 'Nén ảnh cũ', `${Number(body.da_nen) || 0} ảnh`, `bớt ${Number(body.mb_bot) || 0} MB`);
    return { ok: true };
  });

  // Thu gọn tệp CSDL: trả phần trống sau khi nén về cho ổ. Chỉ SQLite; cần ổ còn trống ≥ cỡ tệp sau thu gọn + 50 MB.
  r.post('/api/nen-anh/thu-gon', { roles: [] }, ({ user }) => {
    if (!SQLITE) throw new HttpError(400, 'Chỉ dùng được với cơ sở dữ liệu SQLite');
    const h = tinhHinh(); const can = h.mb_tep - h.mb_cho_trong_trong_tep + 50;
    if (h.mb_cho_trong_trong_tep < 5) return { ok: true, bo_qua: true, ...h };
    if (h.mb_o_con_trong && h.mb_o_con_trong < can) throw new HttpError(400, `Ổ chỉ còn ${h.mb_o_con_trong} MB, cần khoảng ${Math.ceil(can)} MB trống để thu gọn. Xoá bớt bản sao lưu lớn trước.`);
    const t0 = Date.now();
    db.exec('PRAGMA wal_checkpoint(TRUNCATE)'); db.exec('VACUUM'); db.exec('PRAGMA wal_checkpoint(TRUNCATE)');
    const sau = tinhHinh();
    ghiNhatKy(user, 'Thu gọn tệp dữ liệu', `${h.mb_tep} → ${sau.mb_tep} MB`, `${((Date.now() - t0) / 1000).toFixed(0)} giây`);
    return { ok: true, truoc: h.mb_tep, sau: sau.mb_tep, giay: Math.round((Date.now() - t0) / 1000) };
  });
}

module.exports = { register, coJpeg, coExifXoay };
