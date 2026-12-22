'use strict';
// MODULE HỆ THỐNG: tổng quan, thông báo, nhật ký thao tác, sao lưu dữ liệu.
const fs = require('node:fs');
const path = require('node:path');
const db = require('../db');
const E = require('../engine');
const { HttpError } = require('../http');
const { ghiNhatKy, chuoi, homNay, xacMinhQuanTri } = require('../tienich');

const THU_MUC_SAO_LUU = path.join(path.dirname(db.file), 'sao-luu');
// SQLite: bản sao lưu là một tệp .sqlite. MySQL: tệp .dulieu.gz (JSON nén, xem db-mysql.js).
const MYSQL = db.kieu === 'mysql';
const DUOI = MYSQL ? '.dulieu.gz' : '.sqlite';

function taoBanSaoLuu(nhan = 'tu-dong') {
  fs.mkdirSync(THU_MUC_SAO_LUU, { recursive: true });
  const ten = `thi-dua-${new Date().toISOString().replace(/[:T]/g, '-').slice(0, 19)}-${nhan}${DUOI}`;
  const dich = path.join(THU_MUC_SAO_LUU, ten);
  if (MYSQL) db.sapLuu(dich); else db.exec(`VACUUM INTO '${dich.replace(/'/g, "''")}'`);
  // Giữ tối đa 30 bản gần nhất
  const ds = fs.readdirSync(THU_MUC_SAO_LUU).filter((f) => f.endsWith(DUOI) && !f.includes('-gon')).sort();
  for (const f of ds.slice(0, Math.max(0, ds.length - 30))) fs.unlinkSync(path.join(THU_MUC_SAO_LUU, f));
  return { ten, dich };
}

// ===== TỰ SAO LƯU TRÊN HOST (1.76.0) =====
// Ổ dữ liệu trên host nhỏ (1 GB) mà ảnh biên bản chiếm gần hết CSDL, nên:
//  - mỗi ngày một BẢN GỌN: mọi bảng số liệu, bỏ trống các bảng ảnh (vài MB), giữ 14 bản;
//  - mỗi tuần một BẢN ĐẦY ĐỦ (có ảnh) làm lúc 1–4 giờ sáng, chỉ khi ổ còn đủ chỗ, giữ 1 bản.
// Khôi phục bản gọn: thay số liệu, GIỮ NGUYÊN ảnh đang có.
const BANG_ANH = ['anh_bao_cao', 'anh_nen_nep', 'tai_lieu_anh', 'anh_vi_pham_thi', 'anh_chat_luong', 'anh_minh_chung_dh'];
const TOI_DA_ANH_TB = 3; // số ảnh tối đa mỗi thông báo (1.85.0)
const GIU_GON = 14;
const tenMoi = (nhan) => `thi-dua-${new Date().toISOString().replace(/[:T]/g, '-').slice(0, 19)}-${nhan}${DUOI}`;
const dsSaoLuu = (loc) => (fs.existsSync(THU_MUC_SAO_LUU) ? fs.readdirSync(THU_MUC_SAO_LUU).filter((f) => f.endsWith(DUOI) && loc(f)).sort() : []);
const tuoiGio = (f) => (Date.now() - fs.statSync(path.join(THU_MUC_SAO_LUU, f)).mtimeMs) / 3600e3;

function taoBanGon() {
  if (MYSQL) return null;
  fs.mkdirSync(THU_MUC_SAO_LUU, { recursive: true });
  const ten = tenMoi('gon');
  const dich = path.join(THU_MUC_SAO_LUU, ten);
  const tam = dich + '.tam';
  try { fs.unlinkSync(tam); } catch { /* chưa có */ }
  const bangs = db.all("SELECT name, sql FROM main.sqlite_master WHERE type='table' AND name NOT LIKE 'sqlite_%'");
  const { DatabaseSync } = require('node:sqlite');
  const b = new DatabaseSync(tam);
  try { for (const t of bangs) b.exec(t.sql); } finally { b.close(); }
  db.exec(`ATTACH DATABASE '${tam.replace(/'/g, "''")}' AS g`);
  try {
    db.tx(() => {
      for (const t of bangs) if (!BANG_ANH.includes(t.name)) db.run(`INSERT INTO g."${t.name}" SELECT * FROM main."${t.name}"`);
      db.run("INSERT OR REPLACE INTO g.cau_hinh (khoa, gia_tri) VALUES ('sao_luu_gon', '1')");
    });
  } finally { db.exec('DETACH DATABASE g'); }
  fs.renameSync(tam, dich);
  const ds = dsSaoLuu((f) => f.includes('-gon'));
  for (const f of ds.slice(0, Math.max(0, ds.length - GIU_GON))) fs.unlinkSync(path.join(THU_MUC_SAO_LUU, f));
  return { ten, dich };
}

function choTrong() {
  try { const st = fs.statfsSync(path.dirname(db.file)); return st.bavail * st.bsize; } catch { return 0; }
}

/** Gọi mỗi giờ khi chạy trên host (SAO_LUU_GON=1). */
function tuDongTrenHost() {
  if (MYSQL) return;
  const gon = dsSaoLuu((f) => f.includes('-gon'));
  if (!gon.length || tuoiGio(gon[gon.length - 1]) >= 20) {
    const b = taoBanGon(); console.log(`Đã sao lưu gọn: ${b.ten} (${(fs.statSync(b.dich).size / 1048576).toFixed(1)} MB)`);
  }
  const gioVN = (new Date().getUTCHours() + 7) % 24;
  const tuan = dsSaoLuu((f) => f.includes('-tuan'));
  if (gioVN < 1 || gioVN > 4 || (tuan.length && tuoiGio(tuan[tuan.length - 1]) < 6.5 * 24)) return;
  const can = fs.statSync(db.file).size * 1.3 + 100 * 1048576;
  if (choTrong() < can && tuan.length) { for (const f of tuan) fs.unlinkSync(path.join(THU_MUC_SAO_LUU, f)); tuan.length = 0; }
  if (choTrong() < can) { console.warn('!!! Ổ dữ liệu không đủ chỗ cho bản sao lưu đầy đủ hằng tuần — nên nâng dung lượng ổ.'); return; }
  const b = taoBanSaoLuu('tuan');
  for (const f of tuan) fs.unlinkSync(path.join(THU_MUC_SAO_LUU, f));
  console.log(`Đã sao lưu đầy đủ hằng tuần: ${b.ten}`);
}

function register(r) {
  dangKyKhoiPhuc(r);
  r.get('/api/tong-quan', ({ user }) => {
    const hom = homNay();
    const tuanNay = db.get('SELECT * FROM tuan WHERE tu_ngay <= ? AND den_ngay >= ?', hom, hom)
      || db.get('SELECT * FROM tuan WHERE tu_ngay <= ? ORDER BY so_tuan DESC LIMIT 1', hom);
    const o = {
      nguoi_dung: user.ho_ten, vai_tro: user.vai_tro, tuan_hien_tai: tuanNay || null,
      so_tuan: db.get('SELECT COUNT(*) n FROM tuan').n, so_tuan_cong_bo: db.get('SELECT COUNT(*) n FROM tuan WHERE cong_bo = 1').n,
      so_khieu_nai_moi: db.get("SELECT COUNT(*) n FROM khieu_nai WHERE trang_thai = 'moi'").n,
      so_hs: db.get('SELECT COUNT(*) n FROM hs WHERE hoat_dong = 1').n,
    };
    if (tuanNay) {
      o.ghi_nhan_tuan = db.get('SELECT COUNT(*) n FROM ghi_nhan WHERE tuan_id = ? AND da_xoa = 0', tuanNay.id).n;
      const co = new Set(db.all('SELECT lop_id FROM hoc_tap_tuan WHERE tuan_id = ?', tuanNay.id).map((x) => x.lop_id));
      // Lớp đã gửi báo cáo có giờ học, đang chờ duyệt cũng tính là ĐÃ NHẬP (11/12/2026: trước chỉ đếm lớp đã duyệt nên báo sai).
      const choDuyet = new Set(db.all("SELECT lop_id FROM bao_cao_lop WHERE tuan_id = ? AND trang_thai IN ('cho_duyet','da_duyet') AND gio IS NOT NULL AND gio <> '' AND gio <> 'null'", tuanNay.id)
        .map((x) => x.lop_id).filter((id) => !co.has(id)));
      const dsLop = E.dsLop();
      o.so_lop = dsLop.length;
      o.lop_cho_duyet_gio = dsLop.filter((l) => choDuyet.has(l.id)).map((l) => l.id);
      o.lop_chua_nhap_gio = dsLop.filter((l) => !co.has(l.id) && !choDuyet.has(l.id)).map((l) => l.id);
      if (user.vai_tro === 'gvcn') {
        o.lop_cua_toi = user.lop_id;
        const kq = E.tinhTuan(tuanNay.id); const x = kq.ds.find((d) => d.lop_id === user.lop_id);
        o.lop_toi_tuan = { tong: x.tong, hang_khoi: x.hang_khoi, la_lop_truc: x.la_lop_truc };
      }
    }
    return o;
  });

  // 1.85.0: thông báo kèm tối đa 3 ảnh (lịch thi, lịch hoạt động…). Ảnh đã thu nhỏ ở trình duyệt; lưu ở bảng anh_thong_bao.
  // Bảng này KHÔNG nằm trong BANG_ANH → đi theo bản sao lưu gọn và đồng bộ về máy trường như số liệu (ảnh ít, nhỏ).
  r.post('/api/thong-bao', { roles: ['bch', 'bgh'], bodyMax: 12 * 1024 * 1024 }, ({ user, body }) => {
    const td = chuoi(body.tieu_de, 150);
    if (!td) throw new HttpError(400, 'Cần có tiêu đề thông báo');
    const { TOI_DA, nhanDangAnh } = require('../anhchung');
    const anh = (Array.isArray(body.anh) ? body.anh : []).slice(0, TOI_DA_ANH_TB).map((b64, i) => {
      const buf = Buffer.from(String(b64 || ''), 'base64');
      if (buf.length < 200) throw new HttpError(400, `Ảnh thứ ${i + 1} rỗng hoặc hỏng, hãy chọn lại`);
      if (buf.length > TOI_DA) throw new HttpError(400, `Ảnh thứ ${i + 1} quá lớn, hãy chọn ảnh khác`);
      const mime = nhanDangAnh(buf);
      if (!mime) throw new HttpError(400, `Ảnh thứ ${i + 1} không phải JPG, PNG hoặc WebP`);
      return { buf, mime };
    });
    db.tx(() => {
      const id = Number(db.run('INSERT INTO thong_bao (tieu_de, noi_dung, ghim, nguoi) VALUES (?,?,?,?)', td, chuoi(body.noi_dung, 1500), body.ghim ? 1 : 0, user.ho_ten).lastInsertRowid);
      anh.forEach((a, i) => db.run('INSERT INTO anh_thong_bao (thong_bao_id, thu_tu, mime, du_lieu) VALUES (?,?,?,?)', id, i + 1, a.mime, a.buf));
    });
    ghiNhatKy(user, 'Đăng thông báo', td, anh.length ? `${anh.length} ảnh` : '');
    return { ok: true };
  });
  // 1.88.0: sửa thông báo đã đăng — đổi tiêu đề, nội dung, ghim; giữ/bỏ ảnh cũ (giu_anh = [id]) và thêm ảnh mới (anh = [b64]), tổng ≤ 3.
  r.put('/api/thong-bao/:id', { roles: ['bch', 'bgh'], bodyMax: 12 * 1024 * 1024 }, ({ user, params, body }) => {
    const id = Number(params.id);
    const tb = db.get('SELECT id FROM thong_bao WHERE id = ? AND da_xoa = 0', id);
    if (!tb) throw new HttpError(404, 'Thông báo không còn (có thể đã bị gỡ)');
    const td = chuoi(body.tieu_de, 150);
    if (!td) throw new HttpError(400, 'Cần có tiêu đề thông báo');
    const { TOI_DA, nhanDangAnh } = require('../anhchung');
    const cu = db.all('SELECT id FROM anh_thong_bao WHERE thong_bao_id = ? ORDER BY thu_tu, id', id).map((a) => a.id);
    const giu = new Set((Array.isArray(body.giu_anh) ? body.giu_anh : []).map(Number));
    const giuLai = cu.filter((x) => giu.has(x));
    const moi = (Array.isArray(body.anh) ? body.anh : []).map((b64, i) => {
      const buf = Buffer.from(String(b64 || ''), 'base64');
      if (buf.length < 200) throw new HttpError(400, `Ảnh mới thứ ${i + 1} rỗng hoặc hỏng, hãy chọn lại`);
      if (buf.length > TOI_DA) throw new HttpError(400, `Ảnh mới thứ ${i + 1} quá lớn, hãy chọn ảnh khác`);
      const mime = nhanDangAnh(buf);
      if (!mime) throw new HttpError(400, `Ảnh mới thứ ${i + 1} không phải JPG, PNG hoặc WebP`);
      return { buf, mime };
    });
    if (giuLai.length + moi.length > TOI_DA_ANH_TB) throw new HttpError(400, `Mỗi thông báo tối đa ${TOI_DA_ANH_TB} ảnh`);
    db.tx(() => {
      db.run('UPDATE thong_bao SET tieu_de = ?, noi_dung = ?, ghim = ? WHERE id = ?', td, chuoi(body.noi_dung, 1500), body.ghim ? 1 : 0, id);
      cu.filter((x) => !giu.has(x)).forEach((x) => db.run('DELETE FROM anh_thong_bao WHERE id = ?', x));
      giuLai.forEach((x, i) => db.run('UPDATE anh_thong_bao SET thu_tu = ? WHERE id = ?', i + 1, x));
      moi.forEach((a, i) => db.run('INSERT INTO anh_thong_bao (thong_bao_id, thu_tu, mime, du_lieu) VALUES (?,?,?,?)', id, giuLai.length + i + 1, a.mime, a.buf));
    });
    ghiNhatKy(user, 'Sửa thông báo', td, `${giuLai.length + moi.length} ảnh`);
    return { ok: true };
  });
  r.del('/api/thong-bao/:id', { roles: ['bch', 'bgh'] }, ({ user, params }) => {
    db.run('UPDATE thong_bao SET da_xoa = 1 WHERE id = ?', params.id);
    db.run('DELETE FROM anh_thong_bao WHERE thong_bao_id = ?', params.id); // gỡ thông báo thì xoá luôn ảnh cho nhẹ ổ
    ghiNhatKy(user, 'Xoá thông báo', params.id);
    return { ok: true };
  });

  r.get('/api/nhat-ky', { roles: [] }, ({ query }) => {
    const lim = Math.min(Number(query.gioi_han) || 200, 1000);
    return db.all('SELECT * FROM nhat_ky ORDER BY id DESC LIMIT ?', lim);
  });

  r.get('/api/sao-luu', { roles: [] }, () => {
    const ds = fs.existsSync(THU_MUC_SAO_LUU) ? fs.readdirSync(THU_MUC_SAO_LUU).filter((f) => f.endsWith(DUOI)).sort().reverse() : [];
    return ds.map((f) => ({ ten: f, kich_thuoc: fs.statSync(path.join(THU_MUC_SAO_LUU, f)).size }));
  });
  r.post('/api/sao-luu/tao', { roles: [] }, ({ user }) => {
    const b = taoBanSaoLuu('thu-cong');
    ghiNhatKy(user, 'Tạo bản sao lưu', b.ten);
    return { ten: b.ten };
  });
  r.get('/api/sao-luu/tai', { roles: [] }, ({ user, query }) => {
    const ten = path.basename(String(query.ten || ''));
    const f = path.join(THU_MUC_SAO_LUU, ten);
    if (!ten.endsWith(DUOI) || !fs.existsSync(f)) throw new HttpError(404, 'Không có bản sao lưu này');
    ghiNhatKy(user, 'Tải bản sao lưu', ten);
    return { __raw: { type: 'application/octet-stream', body: fs.readFileSync(f), filename: ten } };
  });
}


const TEN_AN_TOAN = MYSQL ? /^[A-Za-z0-9._-]+\.dulieu\.gz$/ : /^[A-Za-z0-9._-]+\.sqlite$/;
const duongDan = (ten) => {
  ten = path.basename(String(ten || ''));
  const f = path.join(THU_MUC_SAO_LUU, ten);
  if (!TEN_AN_TOAN.test(ten) || !fs.existsSync(f)) throw new HttpError(404, 'Không có bản sao lưu này');
  return f;
};

/** Kiểm tra một file có đúng là bản sao lưu của hệ thống này không (không đụng dữ liệu đang chạy). */
function kiemTraBanSaoLuu(file) {
  if (MYSQL) {
    try { return db.kiemTraSaoLuu(file); } catch (e) { throw new HttpError(400, /bảng|quản trị|Không phải/.test(e.message) ? e.message : 'File sao lưu bị hỏng hoặc không đọc được'); }
  }
  const { DatabaseSync } = require('node:sqlite');
  const dau = Buffer.alloc(16); const fd = fs.openSync(file, 'r'); fs.readSync(fd, dau, 0, 16, 0); fs.closeSync(fd);
  if (dau.toString('latin1', 0, 15) !== 'SQLite format 3') throw new HttpError(400, 'Đây không phải file sao lưu của hệ thống (.sqlite)');
  let b;
  try {
    b = new DatabaseSync(file, { readOnly: true });
    const co = new Set(b.prepare("SELECT name FROM sqlite_master WHERE type='table'").all().map((r) => r.name));
    for (const t of ['cau_hinh', 'nguoi_dung', 'lop', 'tuan', 'ghi_nhan']) if (!co.has(t)) throw new HttpError(400, `File thiếu bảng "${t}" nên không phải bản sao lưu của hệ thống`);
    const nAdmin = b.prepare("SELECT COUNT(*) n FROM nguoi_dung WHERE vai_tro='admin' AND hoat_dong=1").get().n;
    if (!nAdmin) throw new HttpError(400, 'Bản sao lưu không có tài khoản quản trị nào đang dùng, khôi phục sẽ không ai đăng nhập được');
    return { lop: b.prepare('SELECT COUNT(*) n FROM lop').get().n, tuan: b.prepare('SELECT COUNT(*) n FROM tuan').get().n, ghi_nhan: b.prepare('SELECT COUNT(*) n FROM ghi_nhan').get().n };
  } catch (e) {
    if (e instanceof HttpError) throw e;
    throw new HttpError(400, 'File sao lưu bị hỏng hoặc không đọc được');
  } finally { try { b?.close(); } catch { /* bỏ qua */ } }
}

/** Ghi đè dữ liệu nghiệp vụ bằng nội dung bản sao lưu. Giữ nguyên nhật ký và phiên đăng nhập. Tất cả hoặc không gì cả. */
function khoiPhucTu(file) {
  const tom = kiemTraBanSaoLuu(file);
  const truoc = taoBanSaoLuu('truoc-khoi-phuc');
  if (MYSQL) { db.khoiPhuc(file); return { tom_tat: tom, ban_truoc: truoc.ten }; }
  db.exec(`ATTACH DATABASE '${file.replace(/'/g, "''")}' AS sl`);
  try {
    const giu = new Set(['nhat_ky', 'phien', 'sqlite_sequence']);
    const bangs = db.all("SELECT name FROM main.sqlite_master WHERE type='table' AND name NOT LIKE 'sqlite_%'").map((r) => r.name).filter((t) => !giu.has(t));
    const coSl = new Set(db.all("SELECT name FROM sl.sqlite_master WHERE type='table'").map((r) => r.name));
    // Bản gọn (1.76.0) không chứa ảnh: giữ nguyên ảnh đang có.
    const gon = coSl.has('cau_hinh') && !!db.get("SELECT 1 x FROM sl.cau_hinh WHERE khoa = 'sao_luu_gon'");
    if (gon) for (const t of BANG_ANH) giu.add(t);
    db.tx(() => {
      for (const t of bangs.filter((x) => !giu.has(x))) {
        db.run(`DELETE FROM main."${t}"`);
        if (!coSl.has(t)) continue;
        const a = new Set(db.all(`PRAGMA sl.table_info("${t}")`).map((c) => c.name));
        const chung = db.all(`PRAGMA main.table_info("${t}")`).map((c) => c.name).filter((c) => a.has(c));
        if (chung.length) db.run(`INSERT INTO main."${t}" (${chung.map((c) => `"${c}"`).join(',')}) SELECT ${chung.map((c) => `"${c}"`).join(',')} FROM sl."${t}"`);
      }      db.run("DELETE FROM main.cau_hinh WHERE khoa = 'sao_luu_gon'");
    });
  } finally { db.exec('DETACH DATABASE sl'); }
  return { tom_tat: tom, ban_truoc: truoc.ten };
}

function dangKyKhoiPhuc(r) {
  r.post('/api/sao-luu/khoi-phuc', { roles: [] }, ({ user, body }) => {
    if (body.xac_nhan !== 'KHOI PHUC') throw new HttpError(400, 'Cần gõ đúng chữ KHOI PHUC để xác nhận');
    xacMinhQuanTri(user, body.mat_khau);
    const f = duongDan(body.ten);
    const kq = khoiPhucTu(f);
    db.run('DELETE FROM phien WHERE nguoi_dung_id NOT IN (SELECT id FROM nguoi_dung WHERE hoat_dong = 1)');
    ghiNhatKy(user, 'KHÔI PHỤC DỮ LIỆU', path.basename(f), `Dữ liệu trước đó được cất ở ${kq.ban_truoc}`);
    return kq;
  });

  // Tải một file sao lưu từ máy tính lên (gửi dạng base64, tối đa ~40 MB)
  r.post('/api/sao-luu/tai-len', { roles: [], bodyMax: 56 * 1024 * 1024 }, ({ user, body }) => {
    const buf = Buffer.from(String(body.noi_dung || ''), 'base64');
    if (buf.length < 4096) throw new HttpError(400, 'File quá nhỏ hoặc rỗng');
    fs.mkdirSync(THU_MUC_SAO_LUU, { recursive: true });
    const ten = `tai-len-${new Date().toISOString().replace(/[:T]/g, '-').slice(0, 19)}${DUOI}`;
    const f = path.join(THU_MUC_SAO_LUU, ten);
    fs.writeFileSync(f, buf);
    try { const tom = kiemTraBanSaoLuu(f); ghiNhatKy(user, 'Tải lên bản sao lưu', ten, tom); return { ten, tom_tat: tom }; }
    catch (e) { fs.unlinkSync(f); throw e; }
  });

  r.get('/api/sao-luu/xem', { roles: [] }, ({ query }) => kiemTraBanSaoLuu(duongDan(query.ten)));

  r.del('/api/sao-luu/:ten', { roles: [] }, ({ user, params, body }) => {
    xacMinhQuanTri(user, body.mat_khau);
    const f = duongDan(params.ten);
    fs.unlinkSync(f);
    ghiNhatKy(user, 'Xoá bản sao lưu', params.ten);
    return { ok: true };
  });
}

module.exports = { register, taoBanSaoLuu, khoiPhucTu, taoBanGon, tuDongTrenHost };
