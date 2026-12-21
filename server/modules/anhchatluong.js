'use strict';
// ẢNH BẢNG ĐIỂM CHẤT LƯỢNG THI (1.84.0, sếp chốt 18/12/2026): lưu ảnh "Thống kê điểm trung bình môn khối" của từng khối,
// từng đợt (mốc / HK I / HK II) để mọi người đối chứng điểm chất lượng thi như ảnh nề nếp, sổ đầu bài.
// Mỗi đợt + khối giữ MỘT ảnh đang dùng: tải ảnh mới thì ảnh cũ được đánh dấu đã xoá (vẫn nằm trong tệp dữ liệu, không mất hẳn).
// Chỉ thêm bảng anh_chat_luong; KHÔNG đụng bảng điểm (diem_mon, chat_luong) hay cách tính điểm.
const db = require('../db');
const { HttpError } = require('../http');
const { nhanDangAnh, TOI_DA } = require('../anhchung');
const { ghiNhatKy, batNhiemVu } = require('../tienich');

const LOAI = { moc: 'Mốc', gk1: 'Giữa kỳ I', hk1: 'Học kỳ I', gk2: 'Giữa kỳ II', hk2: 'Học kỳ II' }; // gk1, gk2 từ 1.90.0
const batLoai = (v) => { if (!LOAI[v]) throw new HttpError(400, 'Đợt phải là moc, gk1, hk1, gk2 hoặc hk2'); return v; };
const batKhoi = (v) => { const k = Number(v); if (![10, 11, 12].includes(k)) throw new HttpError(400, 'Khối phải là 10, 11 hoặc 12'); return k; };

function register(r) {
  // Ai xem được bảng chất lượng thi thì xem được ảnh (giống GET /api/chat-luong).
  r.get('/api/chat-luong/anh', () => db.all('SELECT id, loai, khoi, tao_luc FROM anh_chat_luong WHERE da_xoa = 0 ORDER BY id'));

  r.get('/api/chat-luong/anh/:id', ({ params }) => {
    const a = db.get('SELECT mime, du_lieu FROM anh_chat_luong WHERE id = ? AND da_xoa = 0', Number(params.id));
    if (!a) throw new HttpError(404, 'Không tìm thấy ảnh');
    return { __raw: { type: a.mime, body: Buffer.from(a.du_lieu) } };
  });

  // Người nhập chất lượng thi (BGH, hoặc đ/c BCH được giao) tải ảnh của một khối, một đợt.
  r.post('/api/chat-luong/anh', { roles: ['bgh', 'bch'], bodyMax: 14 * 1024 * 1024 }, ({ user, body }) => {
    batNhiemVu(user, 'ldvs_cl', ['bgh']);
    const loai = batLoai(body.loai); const khoi = batKhoi(body.khoi);
    const buf = Buffer.from(String(body.anh || ''), 'base64');
    if (buf.length < 200) throw new HttpError(400, 'Ảnh rỗng hoặc quá nhỏ');
    if (buf.length > TOI_DA) throw new HttpError(400, 'Ảnh lớn hơn 8 MB, hãy chụp lại ở độ phân giải thấp hơn');
    const mime = nhanDangAnh(buf);
    if (!mime) throw new HttpError(400, 'Chỉ nhận ảnh JPG, PNG hoặc WebP');
    let id;
    db.tx(() => {
      db.run('UPDATE anh_chat_luong SET da_xoa = 1 WHERE loai = ? AND khoi = ? AND da_xoa = 0', loai, khoi);
      id = Number(db.run('INSERT INTO anh_chat_luong (loai, khoi, mime, du_lieu, tao_boi) VALUES (?,?,?,?,?)', loai, khoi, mime, buf, user.id).lastInsertRowid);
    });
    ghiNhatKy(user, 'Lưu ảnh bảng điểm chất lượng thi', `${LOAI[loai]} · khối ${khoi}`, `ảnh #${id}`);
    return { id };
  });

  r.del('/api/chat-luong/anh/:id', { roles: ['bgh', 'bch'] }, ({ user, params }) => {
    batNhiemVu(user, 'ldvs_cl', ['bgh']);
    const a = db.get('SELECT id, loai, khoi FROM anh_chat_luong WHERE id = ? AND da_xoa = 0', Number(params.id));
    if (!a) throw new HttpError(404, 'Không tìm thấy ảnh');
    db.run('UPDATE anh_chat_luong SET da_xoa = 1 WHERE id = ?', a.id);
    ghiNhatKy(user, 'Xoá ảnh bảng điểm chất lượng thi', `${LOAI[a.loai]} · khối ${a.khoi}`, `ảnh #${a.id}`);
    return { ok: true };
  });
}

module.exports = { register };
