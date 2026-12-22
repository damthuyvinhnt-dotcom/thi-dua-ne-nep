'use strict';
// MODULE ĐỒNG BỘ VỀ MÁY TRƯỜNG (1.83.0, sếp chốt 17/12/2026).
// Web trên mạng (ZoCloud) là bản chính; máy trường (https://localhost:3443) là bản DỰ PHÒNG khi mạng gặp sự cố.
// Công cụ tools/tu-dong-bo.js trên máy trường gọi các cửa dưới đây mỗi tối Chủ nhật để kéo số liệu + ảnh mới về.
// Cửa CHỈ ĐỌC, chỉ mở khi máy chủ có biến DONG_BO_MA (≥ 24 ký tự) và yêu cầu gửi đúng mã đó ở tiêu đề X-Dong-Bo.
// Không có biến → trả 404 như không có chức năng. Sai mã nhiều lần → tạm khoá theo địa chỉ máy.
const fs = require('node:fs');
const crypto = require('node:crypto');
const db = require('../db');
const { HttpError } = require('../http');

const BANG_ANH = ['anh_bao_cao', 'anh_nen_nep', 'tai_lieu_anh', 'anh_vi_pham_thi', 'anh_chat_luong', 'anh_minh_chung_dh'];
const SAI = new Map(); // ip -> { n, tu }

function kiemMa(req, ip) {
  const ma = String(process.env.DONG_BO_MA || '');
  if (ma.length < 24 || db.kieu !== 'sqlite') throw new HttpError(404, 'Không có chức năng này');
  const s = SAI.get(ip); const bay = Date.now();
  if (s && s.n >= 10 && bay - s.tu < 3600e3) throw new HttpError(429, 'Sai mã đồng bộ quá nhiều lần, thử lại sau 1 giờ');
  const gui = Buffer.from(String(req.headers['x-dong-bo'] || ''));
  const dung = Buffer.from(ma);
  if (gui.length !== dung.length || !crypto.timingSafeEqual(gui, dung)) {
    const m = s && bay - s.tu < 3600e3 ? s : { n: 0, tu: bay }; m.n++; SAI.set(ip, m);
    throw new HttpError(403, 'Sai mã đồng bộ');
  }
  SAI.delete(ip);
}

const coBang = (t) => !!db.get("SELECT 1 x FROM sqlite_master WHERE type='table' AND name = ?", t);

function register(r) {
  // Máy trường: quản trị viên xem lần đồng bộ gần nhất (tệp du-lieu/dong-bo-trang-thai.json do tools/tu-dong-bo.js ghi).
  r.get('/api/dong-bo/trang-thai', { roles: [] }, () => {
    const f = require('node:path').join(require('node:path').dirname(db.file || ''), 'dong-bo-trang-thai.json');
    try { const t = JSON.parse(fs.readFileSync(f, 'utf8')); return { co: true, lan_cuoi_ok: t.lan_cuoi_ok || null, lan_cuoi_thu: t.lan_cuoi_thu || null, loi_cuoi: t.loi_cuoi || '', ket_qua: t.ket_qua || null }; }
    catch { return { co: false }; }
  });

  // Bản gọn MỚI làm ngay lúc gọi (mọi bảng số liệu, không ảnh, ~2–3 MB). Cũng là thêm một bản sao lưu gọn trên host.
  r.get('/api/dong-bo/gon', { public: true }, ({ req, ip }) => {
    kiemMa(req, ip);
    const b = require('./hethong').taoBanGon();
    return { __raw: { type: 'application/octet-stream', body: fs.readFileSync(b.dich), filename: b.ten } };
  });

  // Danh sách ảnh (không kèm dữ liệu ảnh) để máy trường biết thiếu ảnh nào, ảnh nào đã bị xoá / đổi trạng thái.
  r.get('/api/dong-bo/anh-ds', { public: true }, ({ req, ip, query }) => {
    kiemMa(req, ip);
    const t = String(query.bang || '');
    if (!BANG_ANH.includes(t)) throw new HttpError(400, 'Bảng ảnh không hợp lệ');
    if (!coBang(t)) return { cot: [], dong: [] };
    const cot = db.all(`PRAGMA table_info(${t})`).map((c) => c.name).filter((c) => c !== 'du_lieu');
    return { cot, dong: db.all(`SELECT ${cot.join(', ')}, LENGTH(du_lieu) AS bytes FROM ${t} ORDER BY id`).map((x) => [...cot.map((c) => x[c]), x.bytes]) };
  });

  r.get('/api/dong-bo/anh', { public: true }, ({ req, ip, query }) => {
    kiemMa(req, ip);
    const t = String(query.bang || '');
    if (!BANG_ANH.includes(t)) throw new HttpError(400, 'Bảng ảnh không hợp lệ');
    const a = db.get(`SELECT mime, du_lieu FROM ${t} WHERE id = ?`, Number(query.id));
    if (!a) throw new HttpError(404, 'Không tìm thấy ảnh');
    return { __raw: { type: a.mime, body: Buffer.from(a.du_lieu) } };
  });
}

module.exports = { register };
